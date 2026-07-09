export type InvoiceStatus = 'draft' | 'unpaid' | 'paid' | 'partial' | 'overdue'

export interface Property {
  id: string
  owner_id: string
  name: string
  address: string | null
  created_at: string
}

export interface Unit {
  id: string
  property_id: string
  tenant_name: string
  unit_number: string | null
  address_line: string | null
  active: boolean
  created_at: string
}

export interface ServiceType {
  id: string
  property_id: string
  name: string
  name_sq: string | null
  default_amount: number
  vat_rate: number
  sort_order: number
}

export interface UnitService {
  id: string
  unit_id: string
  service_type_id: string
  amount: number
  active: boolean
  // joined
  service_type?: ServiceType
}

export interface Invoice {
  id: string
  unit_id: string
  invoice_number: string
  period_start: string
  period_end: string
  issue_date: string
  due_date: string
  status: InvoiceStatus
  subtotal: number
  vat_total: number
  total: number
  outstanding_balance: number
  created_at: string
  // joined
  unit?: Unit
  items?: InvoiceItem[]
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  description: string
  description_sq: string | null
  amount: number
  vat_rate: number
  vat_amount: number
  sort_order: number
}

export interface Payment {
  id: string
  invoice_id: string
  amount: number
  paid_at: string
  method: string | null
}
