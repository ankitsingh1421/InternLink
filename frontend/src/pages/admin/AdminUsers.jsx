import { useEffect, useState } from 'react'
import { Users, Search, CheckCircle, XCircle, Building2, GraduationCap, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminAPI } from '../../services/api'
import { Button, Badge, Avatar, Spinner, EmptyState } from '../../components/common/UI'
import { format } from 'date-fns'

const ROLE_ICONS = { STUDENT: GraduationCap, COMPANY: Building2, ADMIN: ShieldCheck }
const ROLE_COLORS = { STUDENT: 'brand', COMPANY: 'success', ADMIN: 'warning' }

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [toggling, setToggling] = useState(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const res = await adminAPI.users({ page: p, size: 20 })
      const data = res.data.data
      const content = data.content || data
      setUsers(p === 0 ? content : prev => [...prev, ...content])
      setTotal(data.totalElements || content.length)
      setPage(p)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [])

  const handleToggle = async (id) => {
    setToggling(id)
    try {
      await adminAPI.toggleUser(id)
      setUsers(prev => prev.map(u => u.id === id ? { ...u, enabled: !u.enabled } : u))
      toast.success('User status updated')
    } catch {
      toast.error('Failed to update user')
    } finally {
      setToggling(null)
    }
  }

  const filtered = search
    ? users.filter(u =>
        u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()))
    : users

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{total} registered users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search users..."
          className="input pl-9"
        />
      </div>

      {loading && page === 0 ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try a different search" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50">
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">User</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Role</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Joined</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Status</th>
                  <th className="text-right px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {filtered.map(u => {
                  const RoleIcon = ROLE_ICONS[u.role] || Users
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.fullName} size="sm" />
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-200">{u.fullName}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={ROLE_COLORS[u.role] || 'default'}>
                          <RoleIcon className="w-2.5 h-2.5" />
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 text-xs">
                        {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={u.enabled ? 'success' : 'danger'}>
                          {u.enabled ? <CheckCircle className="w-2.5 h-2.5" /> : <XCircle className="w-2.5 h-2.5" />}
                          {u.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {u.role !== 'ADMIN' && (
                          <Button
                            variant={u.enabled ? 'danger' : 'secondary'}
                            size="sm"
                            loading={toggling === u.id}
                            onClick={() => handleToggle(u.id)}
                          >
                            {u.enabled ? 'Disable' : 'Enable'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {users.length < total && (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => load(page + 1)} loading={loading}>Load more</Button>
        </div>
      )}
    </div>
  )
}
