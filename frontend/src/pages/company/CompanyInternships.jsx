import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, Eye, Users, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Badge, EmptyState, Spinner, Skeleton } from '@/components/common/UI'
import { internshipAPI } from '@/services/api'
import { format } from 'date-fns'

const STATUS_VARIANT = { ACTIVE: 'success', CLOSED: 'danger', DRAFT: 'warning', EXPIRED: 'default' }

export default function CompanyInternships() {
  const [internships, setInternships] = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [page, setPage]               = useState(0)
  const [totalPages, setTotalPages]   = useState(0)
  const [deleting, setDeleting]       = useState(null)

  const load = (p = 0) => {
    setLoading(true)
    internshipAPI.my({ page: p, size: 10 })
      .then(r => {
        setInternships(r.data.data?.content || [])
        setTotalPages(r.data.data?.totalPages || 0)
      })
      .catch(() => toast.error('Failed to load internships'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this internship? This action cannot be undone.')) return
    setDeleting(id)
    try {
      await internshipAPI.delete(id)
      toast.success('Internship deleted')
      load(page)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete')
    } finally {
      setDeleting(null)
    }
  }

  const filtered = internships.filter(i =>
    i.title.toLowerCase().includes(search.toLowerCase()) ||
    i.location?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <motion.div className="flex items-center justify-between" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <h1 className="page-title">Internship Listings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage all your internship postings.</p>
        </div>
        <Link to="/company/internships/new">
          <Button><Plus className="w-4 h-4" /> Post Internship</Button>
        </Link>
      </motion.div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          className="input pl-10"
          placeholder="Search by title or location..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState icon={Plus} title="No internships found"
              description="Post your first internship to start receiving applications"
              action={<Link to="/company/internships/new"><Button>Post Internship</Button></Link>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800">
                  {['Title', 'Location', 'Status', 'Applicants', 'Views', 'Deadline', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {filtered.map((item, idx) => (
                  <motion.tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }}>
                    <td className="px-4 py-3.5">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.domain} · {item.workMode}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">{item.location}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant={STATUS_VARIANT[item.status] || 'default'}>{item.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                        <Users className="w-3.5 h-3.5 text-slate-400" />{item.applicationCount || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />{item.viewCount || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">
                      {item.applicationDeadline ? format(new Date(item.applicationDeadline), 'MMM dd, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Link to={`/company/internships/${item.id}/edit`}>
                          <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-500 hover:text-brand-500 transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deleting === item.id}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-500 hover:text-red-500 transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <Link to={`/internships/${item.id}`} target="_blank">
                          <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-500 hover:text-brand-500 transition-colors">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-slate-100 dark:border-zinc-800">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => { setPage(p => p - 1); load(page - 1) }}>Previous</Button>
            <span className="text-sm text-slate-500">{page + 1} / {totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= totalPages - 1} onClick={() => { setPage(p => p + 1); load(page + 1) }}>Next</Button>
          </div>
        )}
      </div>
    </div>
  )
}
