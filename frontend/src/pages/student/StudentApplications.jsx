import { useEffect, useState } from 'react'
import { FileText, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { applicationAPI } from '../../services/api'
import { AppStatusBadge, Button, EmptyState, Spinner } from '../../components/common/UI'
import { formatDistanceToNow, format } from 'date-fns'

export default function StudentApplications() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [withdrawing, setWithdrawing] = useState(null)

  const load = async (p = 0) => {
    setLoading(true)
    try {
      const res = await applicationAPI.myApplications({ page: p, size: 10 })
      const data = res.data.data
      setApps(p === 0 ? data.content : prev => [...prev, ...data.content])
      setTotal(data.totalElements)
      setPage(p)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [])

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return
    setWithdrawing(id)
    try {
      await applicationAPI.withdraw(id)
      toast.success('Application withdrawn')
      setApps(prev => prev.map(a => a.id === id ? { ...a, status: 'WITHDRAWN' } : a))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw')
    } finally {
      setWithdrawing(null)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">My Applications</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{total} application{total !== 1 ? 's' : ''} total</p>
      </div>

      {loading && page === 0 ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : apps.length === 0 ? (
        <EmptyState icon={FileText} title="No applications yet" description="Start browsing internships and apply!" />
      ) : (
        <div className="space-y-3">
          {apps.map(a => (
            <div key={a.id} className="card p-5 hover:shadow-card-hover transition-shadow">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">{a.internshipTitle}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{a.companyName} · {a.location} · {a.workMode?.replace('_', ' ')}</p>
                    </div>
                    <AppStatusBadge status={a.status} />
                  </div>

                  {a.companyNote && (
                    <div className="mt-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-800 text-sm text-slate-600 dark:text-slate-300 border-l-2 border-brand-400">
                      <span className="text-xs font-semibold text-slate-400 block mb-0.5">Company Note</span>
                      {a.companyNote}
                    </div>
                  )}

                  {a.interviewScheduledAt && (
                    <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      🗓 Interview: {format(new Date(a.interviewScheduledAt), 'MMM d, yyyy HH:mm')}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                    <p className="text-xs text-slate-400">
                      Applied {a.appliedAt ? formatDistanceToNow(new Date(a.appliedAt), { addSuffix: true }) : ''}
                    </p>
                    <div className="flex gap-2">
                      <a href={`/internships/${a.internshipId}`} target="_blank" rel="noreferrer">
                        <Button variant="ghost" size="sm"><ExternalLink className="w-3 h-3" /> View</Button>
                      </a>
                      {!['WITHDRAWN', 'REJECTED', 'OFFERED'].includes(a.status) && (
                        <Button variant="danger" size="sm" loading={withdrawing === a.id} onClick={() => handleWithdraw(a.id)}>
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {apps.length < total && (
            <div className="flex justify-center pt-4">
              <Button variant="secondary" onClick={() => load(page + 1)} loading={loading}>Load more</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
