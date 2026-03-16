import { useEffect, useState } from 'react'
import { Briefcase, Trash2, Eye, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { internshipAPI, adminAPI } from '../../services/api'
import { Button, Badge, Spinner, EmptyState } from '../../components/common/UI'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'

const STATUS_COLORS = { ACTIVE: 'success', CLOSED: 'danger', DRAFT: 'default', EXPIRED: 'warning' }

export default function AdminInternships() {
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const res = await internshipAPI.search({ page: p, size: 20, keyword: search || undefined })
      const data = res.data.data
      setInternships(p === 0 ? data.content : prev => [...prev, ...data.content])
      setTotal(data.totalElements)
      setPage(p)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this internship permanently?')) return
    setDeleting(id)
    try {
      await adminAPI.deleteInternship(id)
      setInternships(prev => prev.filter(i => i.id !== id))
      toast.success('Internship deleted')
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Internship Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{total} total internships</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-3 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load(0)}
            placeholder="Search internships..."
            className="input pl-9"
          />
        </div>
        <Button onClick={() => load(0)} size="md">Search</Button>
      </div>

      {loading && page === 0 ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : internships.length === 0 ? (
        <EmptyState icon={Briefcase} title="No internships found" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50">
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Title</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Company</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Domain</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Apps</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Posted</th>
                  <th className="text-right px-5 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {internships.map(i => (
                  <tr key={i.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-200 max-w-[180px] truncate">{i.title}</p>
                      <p className="text-xs text-slate-400">{i.location} · {i.workMode}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 text-xs">{i.companyName}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant="brand">{i.domain}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={STATUS_COLORS[i.status] || 'default'}>{i.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{i.applicationCount || 0}</td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 text-xs">
                      {i.createdAt ? format(new Date(i.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <Link to={`/internships/${i.id}`} target="_blank">
                          <Button variant="ghost" size="sm"><Eye className="w-3 h-3" /></Button>
                        </Link>
                        <Button
                          variant="danger"
                          size="sm"
                          loading={deleting === i.id}
                          onClick={() => handleDelete(i.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {internships.length < total && (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => load(page + 1)} loading={loading}>Load more</Button>
        </div>
      )}
    </div>
  )
}
