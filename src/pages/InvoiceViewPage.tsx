import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Invoice, Property, Unit } from '../types'
import InvoicePrintView from '../components/InvoicePrintView'
import { downloadInvoicePdf } from '../lib/InvoicePdf'
import { Download, Printer } from 'lucide-react'
import StatusSelect from '../components/StatusSelect'

export default function InvoiceViewPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [unit, setUnit] = useState<Unit | null>(null)
  const [property, setProperty] = useState<Property | null>(null)

  useEffect(() => {
    if (invoiceId) load(invoiceId)
  }, [invoiceId])

  async function load(id: string) {
    const { data: invoiceData } = await supabase
      .from('invoices')
      .select('*, items:invoice_items(*)')
      .eq('id', id)
      .single()
    if (!invoiceData) return
    setInvoice(invoiceData)

    const { data: unitData } = await supabase
      .from('units')
      .select('*')
      .eq('id', invoiceData.unit_id)
      .single()
    setUnit(unitData)

    if (unitData) {
      const { data: propertyData } = await supabase
        .from('properties')
        .select('*')
        .eq('id', unitData.property_id)
        .single()
      setProperty(propertyData)
    }
  }

  async function updateStatus(status: Invoice['status']) {
    const { error } = await supabase
      .from('invoices')
      .update({ status, outstanding_balance: status === 'paid' ? 0 : invoice!.total })
      .eq('id', invoice!.id)
    if (error) return console.error(error)
    setInvoice((prev) => (prev ? { ...prev, status } : prev))
  }

  if (!invoice || !unit || !property) return <p className="text-ink/40 text-sm">Loading…</p>

  return (
    <div>
      <div className="flex justify-end gap-2 mb-4 print:hidden">
        <StatusSelect status={invoice.status} onChange={updateStatus} />
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 border border-slate-200 bg-white text-sm font-medium px-3 py-2 rounded-md hover:bg-slate-50"
        >
          <Printer size={16} /> Print
        </button>
        <button
          onClick={() => downloadInvoicePdf({ invoice, unit, property })}
          className="flex items-center gap-1.5 bg-accent text-white text-sm font-medium px-3 py-2 rounded-md hover:bg-accent/90"
        >
          <Download size={16} /> Download PDF
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-hidden print:border-0 print:rounded-none">
        <InvoicePrintView invoice={invoice} unit={unit} property={property} />
      </div>
    </div>
  )
}
