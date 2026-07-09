-- ============================================================
-- Property Invoicing schema
-- One "owner" (your client) manages multiple properties.
-- Each property has units (tenants). Each unit has recurring
-- services (a template) which get snapshotted into invoices
-- every billing period, and can be edited before finalizing.
-- ============================================================

create extension if not exists "uuid-ossp";

-- ---------- Properties ----------
create table properties (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  address text,
  created_at timestamptz not null default now()
);

-- ---------- Units (tenants) ----------
create table units (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references properties(id) on delete cascade,
  tenant_name text not null,
  unit_number text,
  address_line text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Service catalog (per property, e.g. Management, Electricity...) ----------
create table service_types (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references properties(id) on delete cascade,
  name text not null,
  default_amount numeric(12,2) not null default 0,
  vat_rate numeric(5,2) not null default 18,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Recurring template per unit (the "mostly fixed" part) ----------
create table unit_services (
  id uuid primary key default uuid_generate_v4(),
  unit_id uuid not null references units(id) on delete cascade,
  service_type_id uuid not null references service_types(id) on delete cascade,
  amount numeric(12,2) not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (unit_id, service_type_id)
);

-- ---------- Invoices (one per unit per billing period) ----------
create type invoice_status as enum ('draft', 'unpaid', 'paid', 'partial', 'overdue');

create table invoices (
  id uuid primary key default uuid_generate_v4(),
  unit_id uuid not null references units(id) on delete cascade,
  invoice_number text not null,
  period_start date not null,
  period_end date not null,
  issue_date date not null default current_date,
  due_date date not null,
  status invoice_status not null default 'draft',
  subtotal numeric(12,2) not null default 0,
  vat_total numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  outstanding_balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (unit_id, period_start)
);

-- ---------- Invoice line items (editable snapshot) ----------
create table invoice_items (
  id uuid primary key default uuid_generate_v4(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  description text not null,
  amount numeric(12,2) not null,
  vat_rate numeric(5,2) not null default 18,
  vat_amount numeric(12,2) not null,
  sort_order int not null default 0
);

-- ---------- Payments (supports partial payments) ----------
create table payments (
  id uuid primary key default uuid_generate_v4(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  amount numeric(12,2) not null,
  paid_at timestamptz not null default now(),
  method text
);

-- ============================================================
-- Row Level Security: everything scopes to the owner's properties
-- ============================================================

alter table properties enable row level security;
alter table units enable row level security;
alter table service_types enable row level security;
alter table unit_services enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table payments enable row level security;

create policy "owner manages own properties"
  on properties for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "owner manages own units"
  on units for all
  using (exists (select 1 from properties p where p.id = units.property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from properties p where p.id = units.property_id and p.owner_id = auth.uid()));

create policy "owner manages own service types"
  on service_types for all
  using (exists (select 1 from properties p where p.id = service_types.property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from properties p where p.id = service_types.property_id and p.owner_id = auth.uid()));

create policy "owner manages own unit services"
  on unit_services for all
  using (exists (
    select 1 from units u join properties p on p.id = u.property_id
    where u.id = unit_services.unit_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from units u join properties p on p.id = u.property_id
    where u.id = unit_services.unit_id and p.owner_id = auth.uid()
  ));

create policy "owner manages own invoices"
  on invoices for all
  using (exists (
    select 1 from units u join properties p on p.id = u.property_id
    where u.id = invoices.unit_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from units u join properties p on p.id = u.property_id
    where u.id = invoices.unit_id and p.owner_id = auth.uid()
  ));

create policy "owner manages own invoice items"
  on invoice_items for all
  using (exists (
    select 1 from invoices i
    join units u on u.id = i.unit_id
    join properties p on p.id = u.property_id
    where i.id = invoice_items.invoice_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from invoices i
    join units u on u.id = i.unit_id
    join properties p on p.id = u.property_id
    where i.id = invoice_items.invoice_id and p.owner_id = auth.uid()
  ));

create policy "owner manages own payments"
  on payments for all
  using (exists (
    select 1 from invoices i
    join units u on u.id = i.unit_id
    join properties p on p.id = u.property_id
    where i.id = payments.invoice_id and p.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from invoices i
    join units u on u.id = i.unit_id
    join properties p on p.id = u.property_id
    where i.id = payments.invoice_id and p.owner_id = auth.uid()
  ));

-- ============================================================
-- Helper: auto-flip status to 'overdue' when due_date has passed
-- (run manually, via cron/Edge Function, or a Supabase scheduled function)
-- ============================================================
create or replace function mark_overdue_invoices()
returns void as $$
begin
  update invoices
  set status = 'overdue'
  where status in ('unpaid', 'partial')
    and due_date < current_date;
end;
$$ language plpgsql security definer;
