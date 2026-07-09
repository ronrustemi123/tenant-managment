import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Invoice, Property, Unit } from '../types'
import StatusBadge from '../components/StatusBadge'
import { formatMoney } from '../lib/invoice'
import StatusSelect from '../components/StatusSelect'

type Row = Invoice & { unit: Unit & { property: Property } }

export default function DashboardPage() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7)) // YYYY-MM

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const start = `${month}-01`
      const { data, error } = await supabase
        .from('invoices')
        .select('*, unit:units(*, property:properties(*))')
        .eq('period_start', start)
        .order('created_at', { ascending: false })

      if (!cancelled) {
        if (error) console.error(error)
        setRows((data as unknown as Row[]) ?? [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [month])

  const totals = useMemo(() => {
    const outstanding = rows
      .filter((r) => r.status !== 'paid')
      .reduce((s, r) => s + r.total, 0)
    const collected = rows.filter((r) => r.status === 'paid').reduce((s, r) => s + r.total, 0)
    return { outstanding, collected }
  }, [rows])

  async function updateStatus(invoiceId: string, status: Row['status']) {
    const { error } = await supabase
      .from('invoices')
      .update({
        status,
        outstanding_balance: status === 'paid' ? 0 : rows.find((r) => r.id === invoiceId)?.total ?? 0,
      })
      .eq('id', invoiceId)
    if (error) {
      console.error(error)
      return
    }
    setRows((prev) => prev.map((r) => (r.id === invoiceId ? { ...r, status } : r)))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-ink/50 text-sm mt-1">Statusi i pagesave mujore për të gjitha pronat</p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="border border-slate-200 rounded-md px-3 py-1.5 text-sm bg-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <SummaryCard label="Paguar këtë muaj" value={totals.collected} tone="good" />
        <SummaryCard label="Pa paguar këtë muaj" value={totals.outstanding} tone="bad" />
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-ink/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Prona</th>
              <th className="text-left px-4 py-3 font-medium">Banori</th>
              <th className="text-left px-4 py-3 font-medium">Nr. i Faturës</th>
              <th className="text-right px-4 py-3 font-medium">Totali</th>
              <th className="text-left px-4 py-3 font-medium">Statusi</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink/40">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink/40">
                  No invoices generated for this month yet.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{row.unit.property.name}</td>
                <td className="px-4 py-3">{row.unit.tenant_name}</td>
                <td className="px-4 py-3 font-mono text-ink/60">
                  <Link to={`/invoices/${row.id}`} className="hover:text-accent">
                    {row.invoice_number}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right font-mono">{formatMoney(row.total)}</td>
                <td className="px-4 py-3">
                  <StatusSelect status={row.status} onChange={(status) => updateStatus(row.id, status)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'good' | 'bad'
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 px-5 py-4">
      <p className="text-xs uppercase tracking-wide text-ink/50">{label}</p>
      <p className={`text-2xl font-semibold mt-1 font-mono ${tone === 'good' ? 'text-good' : 'text-bad'}`}>
        {formatMoney(value)}
      </p>
    </div>
  )
}
