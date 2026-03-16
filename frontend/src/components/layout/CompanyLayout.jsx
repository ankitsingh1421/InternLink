import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { LayoutDashboard, Briefcase, FileText, Building2, PlusCircle, Menu } from 'lucide-react'
import Sidebar from './Sidebar'

const COMPANY_LINKS = [
  { to: '/company/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/company/internships',  icon: Briefcase,       label: 'Internships' },
  { to: '/company/applications', icon: FileText,        label: 'Applications' },
  { to: '/company/profile',      icon: Building2,       label: 'Company Profile' },
]

export function CompanyLayout() {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-zinc-950">
      <Sidebar links={COMPANY_LINKS} collapsed={collapsed} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0">
          <button onClick={() => setCollapsed(c => !c)} className="btn-ghost p-1.5 rounded-lg mr-3">
            <Menu className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Company Portal</span>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default CompanyLayout
