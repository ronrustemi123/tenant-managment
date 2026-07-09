import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Invoice, ServiceType, Unit, UnitService } from '../types'
import StatusBadge from '../components/StatusBadge'
import { formatMoney } from '../lib/invoice'

export default function UnitDetailPage() {
  const { unitId } = useParams<{ unitId: string }>()
  const [unit, setUnit] = useState<Unit | null>(null)
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([])
  const [unitServices, setUnitServices] = useState<UnitService[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])

  useEffect(() => {
    if (unitId) load(unitId)
  }, [unitId])

  async function load(id: string) {
    const { data: unitData } = await supabase.from('units').select('*').eq('id', id).single()
    if (!unitData) return
    setUnit(unitData)

    const [{ data: services }, { data: existing }, { data: invoiceData }] = await Promise.all([
      supabase
        .from('service_types')
        .select('*')
        .eq('property_id', unitData.property_id)
        .order('sort_order'),
      supabase.from('unit_services').select('*').eq('unit_id', id),
      supabase
        .from('invoices')
        .select('*')
        .eq('unit_id', id)
        .order('period_start', { ascending: false }),
    ])
    setServiceTypes(services ?? [])
    setUnitServices(existing ?? [])
    setInvoices(invoiceData ?? [])
  }

  async function toggleService(serviceType: ServiceType, checked: boolean) {
    if (!unitId) return
    const existing = unitServices.find((us) => us.service_type_id === serviceType.id)

    if (checked && !existing) {
      const { data, error } = await supabase
        .from('unit_services')
        .insert({
          unit_id: unitId,
          service_type_id: serviceType.id,
          amount: serviceType.default_amount,
          active: true,
        })
        .select()
        .single()
      if (error) return console.error(error)
      setUnitServices((prev) => [...prev, data])
    } else if (!checked && existing) {
      const { error } = await supabase.from('unit_services').delete().eq('id', existing.id)
      if (error) return console.error(error)
      setUnitServices((prev) => prev.filter((us) => us.id !== existing.id))
    }
  }

  async function updateAmount(unitServiceId: string, amount: number) {
    setUnitServices((prev) => prev.map((us) => (us.id === unitServiceId ? { ...us, amount } : us)))
    const { error } = await supabase.from('unit_services').update({ amount }).eq('id', unitServiceId)
    if (error) console.error(error)
  }

  if (!unit) return <p className="text-ink/40 text-sm">Loading…</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">{unit.tenant_name}</h1>
          <p className="text-ink/50 text-sm mt-1">
            {unit.address_line} {unit.unit_number && `· Unit ${unit.unit_number}`}
          </p>
        </div>
        <Link
          to={`/units/${unit.id}/generate`}
          className="bg-accent text-white text-sm font-medium px-3 py-2 rounded-md hover:bg-accent/90"
        >
          Gjenero faturën
        </Link>
      </div>

      {/* Recurring service template */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/60 mb-3">
          Shërbime të përsëritura
        </h2>
        <p className="text-ink/50 text-sm mb-3">
          Zgjidhni për cilat shërbime faturohet ky pronarë dhe shumën periodike. Këto shuma plotësojnë paraprakisht çdo faturë të re — ju prapë mund t'i rregulloni ato për çdo faturë më vonë.
        </p>
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {serviceTypes.map((st) => {
            const us = unitServices.find((u) => u.service_type_id === st.id)
            const checked = !!us
            return (
              <div key={st.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => toggleService(st, e.target.checked)}
                    className="w-4 h-4"
                  />
                  {st.name}
                </label>
                {checked && us && (
                  <div className="flex items-center gap-2">
                    <span className="text-ink/40 text-xs">Çmimi</span>
                    <input
                      type="number"
                      step="0.01"
                      value={us.amount}
                      onChange={(e) => updateAmount(us.id, Number(e.target.value))}
                      className="border border-slate-200 rounded-md px-2 py-1 w-24 text-right font-mono text-sm"
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Invoice history */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/60 mb-3">
          Historiku i faturave
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {invoices.length === 0 && (
            <p className="px-4 py-4 text-sm text-ink/40">Ende nuk janë gjeneruar fatura.</p>
          )}
          {invoices.map((inv) => (
            <Link
              key={inv.id}
              to={`/invoices/${inv.id}`}
              className="flex items-center justify-between px-4 py-3 text-sm hover:bg-slate-50"
            >
              <span className="font-mono">{inv.invoice_number}</span>
              <span className="text-ink/50">{inv.period_start}</span>
              <span className="font-mono">{formatMoney(inv.total)} (мкд)</span>
              <StatusBadge status={inv.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
