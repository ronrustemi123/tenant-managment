import { NavLink, Outlet } from 'react-router-dom'
import { Building2, LayoutDashboard } from 'lucide-react'

const navItem =
  'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors'

export default function Layout() {
  return (
    <div className="min-h-full flex">
      <aside className="w-60 shrink-0 border-r border-slate-200 bg-white px-3 py-6">
        <div className="px-3 mb-8">
          <p className="text-sm font-semibold tracking-tight text-ink">DARBOGROUP</p>
        </div>
        <nav className="flex flex-col gap-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${navItem} ${isActive ? 'bg-accent/10 text-accent' : 'text-ink/70 hover:bg-slate-100'}`
            }
          >
            <LayoutDashboard size={17} />
            Dashboard
          </NavLink>
          <NavLink
            to="/properties"
            className={({ isActive }) =>
              `${navItem} ${isActive ? 'bg-accent/10 text-accent' : 'text-ink/70 hover:bg-slate-100'}`
            }
          >
            <Building2 size={17} />
            Pronat
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 px-8 py-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
