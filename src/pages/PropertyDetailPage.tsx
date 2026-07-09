import { FormEvent, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Property, ServiceType, Unit } from '../types'
import { Plus } from 'lucide-react'
import { formatMoney } from '../lib/invoice'

export default function PropertyDetailPage() {
  const { propertyId } = useParams<{ propertyId: string }>()
  const [property, setProperty] = useState<Property | null>(null)
  const [units, setUnits] = useState<Unit[]>([])
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([])
  const [showUnitForm, setShowUnitForm] = useState(false)
  const [showServiceForm, setShowServiceForm] = useState(false)

  useEffect(() => {
    if (propertyId) load(propertyId)
  }, [propertyId])

  async function load(id: string) {
    const [{ data: prop }, { data: unitData }, { data: serviceData }] = await Promise.all([
      supabase.from('properties').select('*').eq('id', id).single(),
      supabase.from('units').select('*').eq('property_id', id).order('unit_number'),
      supabase.from('service_types').select('*').eq('property_id', id).order('sort_order'),
    ])
    setProperty(prop)
    setUnits(unitData ?? [])
    setServiceTypes(serviceData ?? [])
  }

  async function addUnit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const { error } = await supabase.from('units').insert({
      property_id: propertyId,
      tenant_name: form.get('tenant_name'),
      unit_number: form.get('unit_number'),
      address_line: form.get('address_line'),
    })
    if (error) console.error(error)
    setShowUnitForm(false)
    if (propertyId) load(propertyId)
  }

  async function addServiceType(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const { error } = await supabase.from('service_types').insert({
      property_id: propertyId,
      name: form.get('name'),
      name_sq: form.get('name_sq') || null,
      default_amount: Number(form.get('default_amount')),
      vat_rate: Number(form.get('vat_rate')) || 18,
      sort_order: serviceTypes.length,
    })
    if (error) console.error(error)
    setShowServiceForm(false)
    if (propertyId) load(propertyId)
  }

  if (!property) return <p className="text-ink/40 text-sm">Loading…</p>

  return (
    <div>
      <h1 className="text-xl font-semibold">{property.name}</h1>
      <p className="text-ink/50 text-sm mt-1 mb-6">{property.address}</p>

      {/* Service catalog */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/60">
            Katalogu i shërbimeve
          </h2>
          <button
            onClick={() => setShowServiceForm((v) => !v)}
            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <Plus size={14} /> Shto Shërbim
          </button>
        </div>

        {showServiceForm && (
          <form
            onSubmit={addServiceType}
            className="bg-white border border-slate-200 rounded-lg p-4 mb-3 grid grid-cols-4 gap-3 items-end"
          >
            <input
              name="name"
              required
              placeholder="Emri (Maqedonisht) e.g. Електрична енергија"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm col-span-2"
            />
            <input
              name="name_sq"
              placeholder="Emri (Shqip) e.g. Energjia elektrike"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm col-span-2"
            />
            <input
              name="default_amount"
              type="number"
              step="0.01"
              required
              placeholder="Shuma e paracaktuar (мкд)"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm"
            />
            <input
              name="vat_rate"
              type="number"
              step="0.01"
              placeholder="VAT %"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm"
            />
            <button type="submit" className="col-span-4 w-fit bg-ink text-white text-sm font-medium px-3 py-2 rounded-md">
              Ruaj
            </button>
          </form>        )}

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {serviceTypes.length === 0 && (
            <p className="px-4 py-4 text-sm text-ink/40">
              Ende nuk ka shërbime. Shtoni shërbime të tilla si: administrimi, energjia elektrike, higjiena, mirëmbajtja e ashensorit, fondi rezervë, pastrimi i oborrit.
            </p>
          )}
          {serviceTypes.map((s) => (
            <div key={s.id} className="flex justify-between px-4 py-3 text-sm">
              <span>{s.name}</span>
              <span className="font-mono text-ink/60">
                {formatMoney(s.default_amount)} (мкд) · {s.vat_rate}% VAT
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Units */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/60">Pronaret / njësitë</h2>
          <button
            onClick={() => setShowUnitForm((v) => !v)}
            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <Plus size={14} /> Shto pronarë 
          </button>
        </div>

        {showUnitForm && (
          <form
            onSubmit={addUnit}
            className="bg-white border border-slate-200 rounded-lg p-4 mb-3 grid grid-cols-3 gap-3 items-end"
          >
            <input
              name="tenant_name"
              required
              placeholder="Emri i pronarit"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm"
            />
            <input
              name="unit_number"
              placeholder="Numri i njësisë"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm"
            />
            <input
              name="address_line"
              placeholder="Adresa"
              className="border border-slate-200 rounded-md px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="col-span-3 w-fit bg-ink text-white text-sm font-medium px-3 py-2 rounded-md"
            >
              Ruaj
            </button>
          </form>
        )}

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {units.length === 0 && <p className="px-4 py-4 text-sm text-ink/40">No tenants yet.</p>}
          {units.map((u) => (
            <Link
              key={u.id}
              to={`/units/${u.id}`}
              className="flex justify-between px-4 py-3 text-sm hover:bg-slate-50"
            >
              <span>{u.tenant_name}</span>
              <span className="text-ink/50">Numri i njësisë: {u.unit_number}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
