import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { ServiceType, Unit, UnitService } from '../types'
import {
  computeTotals,
  firstAndLastOfMonth,
  formatMoney,
  generateInvoiceNumber,
  toISODate,
} from '../lib/invoice'
import { Trash2, Plus } from 'lucide-react'

interface DraftItem {
  description: string
  description_sq: string | null
  amount: number
  vat_rate: number
}

export default function GenerateInvoicePage() {
  const { unitId } = useParams<{ unitId: string }>()
  const navigate = useNavigate()

  const [unit, setUnit] = useState<Unit | null>(null)
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [issueDate, setIssueDate] = useState(() => toISODate(new Date()))
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 15)
    return toISODate(d)
  })
  const [items, setItems] = useState<DraftItem[]>([])
  const [saving, setSaving] = useState(false)
  const [numberTouched, setNumberTouched] = useState(false)

  useEffect(() => {
    if (unitId) loadTemplate(unitId)
  }, [unitId])

  // Suggest a default invoice number once we know how many invoices already
  // exist — but only if the admin hasn't typed their own yet.
  useEffect(() => {
    if (numberTouched) return
    suggestInvoiceNumber()
  }, [month, numberTouched])

  async function suggestInvoiceNumber() {
    const { count } = await supabase
      .from('invoices')
      .select('*', { count: 'exact', head: true })
    const [year, monthStr] = month.split('-').map(Number)
    const { start } = firstAndLastOfMonth(year, monthStr - 1)
    setInvoiceNumber(generateInvoiceNumber(start, (count ?? 0) + 1))
  }

  async function loadTemplate(id: string) {
    const { data: unitData } = await supabase.from('units').select('*').eq('id', id).single()
    setUnit(unitData)

    const { data: unitServices } = await supabase
      .from('unit_services')
      .select('*, service_type:service_types(*)')
      .eq('unit_id', id)
      .eq('active', true)

    const draft: DraftItem[] = ((unitServices as (UnitService & { service_type: ServiceType })[]) ?? []).map(
      (us) => ({
        description: us.service_type.name,
        description_sq: us.service_type.name_sq,
        amount: us.amount,
        vat_rate: us.service_type.vat_rate,
      })
    )
    setItems(draft)
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function addItem() {
    setItems((prev) => [...prev, { description: '', description_sq: '', amount: 0, vat_rate: 0 }])
  }

  const totals = computeTotals(items)

  async function handleSave() {
    if (!unitId) return
    setSaving(true)

    const [year, monthStr] = month.split('-').map(Number)
    const { start, end } = firstAndLastOfMonth(year, monthStr - 1)

    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert({
        unit_id: unitId,
        invoice_number: invoiceNumber,
        period_start: toISODate(start),
        period_end: toISODate(end),
        issue_date: issueDate,
        due_date: dueDate,
        status: 'unpaid',
        subtotal: totals.subtotal,
        vat_total: totals.vat_total,
        total: totals.total,
        outstanding_balance: totals.total,
      })
      .select()
      .single()

    if (error || !invoice) {
      console.error(error)
      setSaving(false)
      return
    }

    const itemRows = items.map((it, i) => ({
      invoice_id: invoice.id,
      description: it.description,
      description_sq: it.description_sq,
      amount: it.amount,
      vat_rate: it.vat_rate,
      vat_amount: it.amount * (it.vat_rate / 100),
      sort_order: i,
    }))
    const { error: itemsError } = await supabase.from('invoice_items').insert(itemRows)
    if (itemsError) console.error(itemsError)

    setSaving(false)
    navigate(`/invoices/${invoice.id}`)
  }

  if (!unit) return <p className="text-ink/40 text-sm">Loading…</p>

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold mb-1">Gjenero faturën</h1>
      <p className="text-ink/50 text-sm mb-6">{unit.tenant_name}</p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-xs text-ink/50 block mb-1">Muaji i faturimit</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm bg-white w-full"
          />
        </div>
        <div>
          <label className="text-xs text-ink/50 block mb-1">Numri i faturës</label>
          <input
            value={invoiceNumber}
            onChange={(e) => {
              setInvoiceNumber(e.target.value)
              setNumberTouched(true)
            }}
            placeholder="e.g. 3544-2601"
            className="border border-slate-200 rounded-md px-3 py-2 text-sm bg-white w-full font-mono"
          />
        </div>
        <div>
          <label className="text-xs text-ink/50 block mb-1">Data e lëshimit</label>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm bg-white w-full"
          />
        </div>
        <div>
          <label className="text-xs text-ink/50 block mb-1">Data e skadimit</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm bg-white w-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-ink/50 uppercase tracking-wide">
        <span className="flex-1">Përshkrim (MK)</span>
        <span className="flex-1">Përshkrim (SQ)</span>
        <span className="w-16 text-right">VAT %</span>
        <span className="w-24 text-right">Çmimi (мкд)</span>
        <span className="w-4"></span>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 mb-4">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 px-4 py-2.5">
            <input
              value={item.description}
              onChange={(e) => updateItem(i, { description: e.target.value })}
              placeholder="e.g. Електрична енергија"
              className="flex-1 border border-slate-200 rounded-md px-2 py-1.5 text-sm"
            />
            <input
              value={item.description_sq ?? ''}
              onChange={(e) => updateItem(i, { description_sq: e.target.value })}
              placeholder="e.g. Energjia elektrike"
              className="flex-1 border border-slate-200 rounded-md px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              step="0.01"
              value={item.vat_rate}
              onChange={(e) => updateItem(i, { vat_rate: Number(e.target.value) })}
              className="w-16 border border-slate-200 rounded-md px-2 py-1.5 text-sm text-right"
              title="VAT %"
            />
            <input
              type="number"
              step="0.01"
              value={item.amount}
              onChange={(e) => updateItem(i, { amount: Number(e.target.value) })}
              className="w-24 border border-slate-200 rounded-md px-2 py-1.5 text-sm text-right font-mono"
              title="Amount"
            />
            <button onClick={() => removeItem(i)} className="text-ink/30 hover:text-bad" title="Remove line">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="px-4 py-4 text-sm text-ink/40">
            No recurring services configured. Add line items manually or set up a service
            template on the unit page first.
          </p>
        )}
      </div>

      <button
        onClick={addItem}
        className="flex items-center gap-1 text-sm font-medium text-accent hover:underline mb-6"
      >
        <Plus size={18} /> Shto shërbim
      </button>

      <div className="flex justify-end mb-6">
        <div className="w-56 space-y-1 text-sm">
          <div className="flex justify-between text-ink/60">
            <span>Nëntotali</span>
            <span className="font-mono">{formatMoney(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink/60">
            <span>VAT</span>
            <span className="font-mono">{formatMoney(totals.vat_total)}</span>
          </div>
          <div className="flex justify-between font-semibold border-t border-slate-200 pt-1">
            <span>Totali</span>
            <span className="font-mono">{formatMoney(totals.total)}</span>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving || items.length === 0 || !invoiceNumber}
        className="bg-accent text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-accent/90 disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Ruaj faturën'}
      </button>
    </div>
  )
}
