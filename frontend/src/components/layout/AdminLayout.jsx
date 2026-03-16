import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { LayoutDashboard, Users, Briefcase, Menu } from 'lucide-react'
import Sidebar from './Sidebar'

const ADMIN_LINKS = [
  { to: '/admin/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users',       icon: Users,           label: 'Users' },
  { to: '/admin/internships', icon: Briefcase,       label: 'Internships' },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-zinc-950">
      <Sidebar links={ADMIN_LINKS} collapsed={collapsed} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0">
          <button onClick={() => setCollapsed(c => !c)} className="btn-ghost p-1.5 rounded-lg mr-3">
            <Menu className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Admin Panel</span>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
