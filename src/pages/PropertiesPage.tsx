import { FormEvent, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Property } from '../types'
import { Plus } from 'lucide-react'

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) console.error(error)
    setProperties(data ?? [])
    setLoading(false)
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('properties').insert({
      name,
      address,
      owner_id: user.id,
    })
    if (error) {
      console.error(error)
      return
    }
    setName('')
    setAddress('')
    setShowForm(false)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Pronat</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 bg-accent text-white text-sm font-medium px-3 py-2 rounded-md hover:bg-accent/90"
        >
          <Plus size={16} />
          Shto pronë
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-slate-200 rounded-lg p-4 mb-6 grid grid-cols-2 gap-3"
        >
          <input
            required
            placeholder="Property name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm col-span-2 sm:col-span-1"
          />
          <input
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm col-span-2 sm:col-span-1"
          />
          <button
            type="submit"
            className="col-span-2 bg-ink text-white text-sm font-medium px-3 py-2 rounded-md w-fit"
          >
            Save
          </button>
        </form>
      )}

      {loading && <p className="text-ink/40 text-sm">Loading…</p>}

      <div className="grid grid-cols-2 gap-4">
        {properties.map((p) => (
          <Link
            key={p.id}
            to={`/properties/${p.id}`}
            className="bg-white border border-slate-200 rounded-lg p-4 hover:border-accent transition-colors"
          >
            <p className="font-medium">{p.name}</p>
            <p className="text-ink/50 text-sm mt-1">Adresa: {p.address}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
