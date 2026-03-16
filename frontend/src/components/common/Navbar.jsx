import { Link, useNavigate } from 'react-router-dom'
import { Moon, Sun, Menu, X, Briefcase } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { Button, Avatar } from './UI'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { toggle, isDark } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const dashboardPath = user
    ? user.role === 'STUDENT'  ? '/student/dashboard'
    : user.role === 'COMPANY'  ? '/company/dashboard'
    : '/admin/dashboard'
    : null

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">
              Intern<span className="text-brand-500">Link</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link to="/internships" className="btn-ghost text-sm">Browse Internships</Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="btn-ghost p-2 rounded-xl">
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <div className="flex items-center gap-2">
                <Link to={dashboardPath}>
                  <Button variant="secondary" size="sm">Dashboard</Button>
                </Link>
                <button onClick={handleLogout} className="btn-ghost text-sm">Logout</button>
                <Avatar name={user.fullName} size="sm" />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"><Button variant="ghost" size="sm">Login</Button></Link>
                <Link to="/register"><Button size="sm">Sign Up</Button></Link>
              </div>
            )}
            <button className="md:hidden btn-ghost p-2" onClick={() => setMobileOpen(o => !o)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 dark:border-zinc-800 space-y-1 animate-slide-up">
            <Link to="/internships" className="block px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-xl" onClick={() => setMobileOpen(false)}>Browse Internships</Link>
            {!user && <>
              <Link to="/login" className="block px-3 py-2 text-sm" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="block px-3 py-2 text-sm text-brand-500 font-semibold" onClick={() => setMobileOpen(false)}>Sign Up</Link>
            </>}
          </div>
        )}
      </div>
    </header>
  )
}
