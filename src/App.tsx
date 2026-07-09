import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabaseClient'
import Layout from './components/Layout'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import UnitDetailPage from './pages/UnitDetailPage'
import GenerateInvoicePage from './pages/GenerateInvoicePage'
import InvoiceViewPage from './pages/InvoiceViewPage'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) return null
  if (!session) return <AuthPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/properties/:propertyId" element={<PropertyDetailPage />} />
        <Route path="/units/:unitId" element={<UnitDetailPage />} />
        <Route path="/units/:unitId/generate" element={<GenerateInvoicePage />} />
        <Route path="/invoices/:invoiceId" element={<InvoiceViewPage />} />
      </Route>
    </Routes>
  )
}
