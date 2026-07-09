# Property Invoicing

A monthly billing tracker for property managers with multiple properties and
tenants. Configure recurring services per tenant, generate editable monthly
invoices, track paid/unpaid/overdue status, and produce a printable invoice
(print or downloadable PDF) styled after a standard property-management
invoice layout.

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- Supabase (Postgres + Auth, with row-level security)
- `@react-pdf/renderer` for PDF export

## Setup

1. **Create a Supabase project** at https://supabase.com.

2. **Run the migration** in `supabase/migrations/0001_init.sql` against your
   project. Easiest way: open the Supabase SQL Editor and paste the file
   contents, or use the Supabase CLI:
   ```bash
   supabase link --project-ref your-project-ref
   supabase db push
   ```

3. **Enable email/password auth** (it's on by default in Supabase Auth
   settings). This is what your client will use to log in — every property
   they create is scoped to their account via `owner_id`, enforced by RLS.

4. **Copy `.env.example` to `.env`** and fill in your project's URL and anon
   key (Project Settings → API in the Supabase dashboard):
   ```bash
   cp .env.example .env
   ```

5. **Install and run**:
   ```bash
   npm install
   npm run dev
   ```

6. Open the app, sign up with an email/password, and you're in.

## How it's structured

- **Properties** — your client's buildings/associations. Each has its own
  **service catalog** (e.g. Management, Electricity, Hygiene, Elevator
  maintenance, Reserve fund, Yard cleaning) with default prices.
- **Units** — tenants within a property. Each unit has a **recurring service
  template** (`unit_services`) — pick which services apply and at what
  amount. This is the "mostly fixed" config that doesn't need touching every
  month.
- **Generate invoice** — pulls that template into an editable draft for a
  chosen month. Your client can tweak amounts, remove a line, or add a
  one-off charge before saving — covering the months where something's
  different.
- **Invoices** — once saved, each invoice is a locked-in snapshot
  (`invoice_items`) with its own status (unpaid/paid/partial/overdue).
- **Dashboard** — filter by month to see every invoice's status across all
  properties, with running collected/outstanding totals. "Mark paid" flips
  status directly from the table.
- **Invoice view** — the printable layout, with both a "Print" button
  (browser print dialog, styled via `@media print`) and a "Download PDF"
  button (generates a real PDF via `@react-pdf/renderer`, not a screenshot).

## Things you'll likely want to add next

- **Overdue automation**: the migration includes a `mark_overdue_invoices()`
  SQL function but it needs to be triggered — either a
  [Supabase scheduled Edge Function](https://supabase.com/docs/guides/functions/schedule-functions)
  running daily, or `pg_cron` if enabled on your plan.
- **Partial payments**: the `payments` table exists in the schema but isn't
  wired into the UI yet — right now "Mark paid" sets status directly. Add a
  small form on the invoice view to log partial payments and compute
  `outstanding_balance` from the sum.
- **Multi-user per client**: right now one `owner_id` per property. If your
  client has staff who also need access, you'd add a `property_members`
  join table and adjust the RLS policies accordingly.
- **Invoice numbering**: currently a simple global sequential counter. If
  your client wants per-property sequences (e.g. resetting each year), that
  logic lives in `GenerateInvoicePage.tsx` and is easy to swap out.
- **Cyrillic support in PDF**: `@react-pdf/renderer` ships with Helvetica by
  default, which doesn't render Cyrillic. If tenant names or descriptions
  need Cyrillic, register a font (e.g. Noto Sans) via `Font.register()` in
  `InvoicePdf.tsx`.
