import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, FileText, ExternalLink, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Badge, AppStatusBadge, EmptyState, Spinner, Avatar, Skeleton } from '@/components/common/UI'
import { applicationAPI } from '@/services/api'
import { formatDistanceToNow, format } from 'date-fns'

const STATUSES = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED', 'REJECTED']

export default function CompanyApplications() {
  const [apps, setApps]           = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [filterStatus, setFilter] = useState('')
  const [selected, setSelected]   = useState(null)
  const [updating, setUpdating]   = useState(false)
  const [note, setNote]           = useState('')
  const [page, setPage]           = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const load = (p = 0) => {
    setLoading(true)
    applicationAPI.companyApps({ page: p, size: 12 })
      .then(r => {
        setApps(r.data.data?.content || [])
        setTotalPages(r.data.data?.totalPages || 0)
      })
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleStatusUpdate = async (appId, status) => {
    setUpdating(true)
    try {
      await applicationAPI.updateStatus(appId, status, note)
      toast.success('Status updated!')
      setApps(prev => prev.map(a => a.id === appId ? { ...a, status } : a))
      setSelected(prev => prev && prev.id === appId ? { ...prev, status } : prev)
      setNote('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update')
    } finally {
      setUpdating(false)
    }
  }

  const filtered = apps.filter(a => {
    const matchSearch = !search || a.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      a.internshipTitle?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || a.status === filterStatus
    return matchSearch && matchStatus
  })

  const fileBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
  const normalizeResumeUrl = (url) => {
    const normalized = url?.includes('/uploads/')
      ? url.replace('/uploads/', '/files/view/')
      : url
    if (!normalized) return normalized
    if (normalized.startsWith('http')) return normalized
    return `${fileBaseUrl}${normalized.startsWith('/') ? '' : '/'}${normalized}`
  }

  return (
    <div className="p-6 max-w-7xl">
      <motion.div className="mb-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Applications</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Review and manage all applicants.</p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="input pl-10" placeholder="Search applicants..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={filterStatus} onChange={e => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      <div className="flex gap-5">
        {/* Applications list */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="card p-8">
              <EmptyState icon={FileText} title="No applications found" description="No applications match your filters" />
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((app, i) => (
                <motion.div key={app.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  onClick={() => setSelected(app)}
                  className={`card p-4 cursor-pointer transition-all duration-150 hover:shadow-card-hover ${selected?.id === app.id ? 'ring-2 ring-brand-500/30 border-brand-200 dark:border-brand-800' : ''}`}>
                  <div className="flex items-center gap-3">
                    <Avatar name={app.studentName} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{app.studentName}</p>
                        <AppStatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{app.internshipTitle}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {app.studentUniversity} · Applied {app.appliedAt ? formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true }) : ''}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => { setPage(p => p - 1); load(page - 1) }}>Previous</Button>
              <span className="text-sm text-slate-500">{page + 1} / {totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= totalPages - 1} onClick={() => { setPage(p => p + 1); load(page + 1) }}>Next</Button>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {selected && (
            <motion.div className="w-80 shrink-0" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
              <div className="card p-5 sticky top-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">Applicant Details</h3>
                  <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">&times;</button>
                </div>

                <div className="flex items-center gap-3">
                  <Avatar name={selected.studentName} size="lg" />
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{selected.studentName}</p>
                    <p className="text-xs text-slate-500">{selected.studentEmail}</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  {[
                    { label: 'University', value: selected.studentUniversity },
                    { label: 'Major',      value: selected.studentMajor },
                    { label: 'Applied',    value: selected.appliedAt ? format(new Date(selected.appliedAt), 'MMM dd, yyyy') : '—' },
                    { label: 'Position',   value: selected.internshipTitle },
                  ].map(({ label, value }) => value && (
                    <div key={label} className="flex justify-between">
                      <span className="text-slate-500">{label}</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300 text-right max-w-[55%] truncate">{value}</span>
                    </div>
                  ))}
                </div>

                {selected.coverLetter && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Cover Letter</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-4">{selected.coverLetter}</p>
                  </div>
                )}

                {selected.resumeUrl && (
                  <a href={normalizeResumeUrl(selected.resumeUrl)} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-brand-500 hover:text-brand-600 font-medium">
                    <FileText className="w-4 h-4" /> View Resume <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Update Status</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STATUSES.map(s => (
                      <button key={s} disabled={updating || selected.status === s}
                        onClick={() => handleStatusUpdate(selected.id, s)}
                        className={`text-xs py-1.5 px-2 rounded-lg border transition-colors font-medium
                          ${selected.status === s
                            ? 'bg-brand-50 dark:bg-brand-950/40 border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-400'
                            : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-40'}`}>
                        {s.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                  <textarea className="input mt-3 text-xs" rows={2} placeholder="Add a note for the applicant (optional)..."
                    value={note} onChange={e => setNote(e.target.value)} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
