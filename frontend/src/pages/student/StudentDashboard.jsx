import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Search, Clock, CheckCircle, XCircle, ArrowRight, TrendingUp, Award } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { applicationAPI, internshipAPI } from '../../services/api'
import { StatCard, Spinner } from '../../components/common/UI'
import InternshipCardComp from '../../components/common/InternshipCard'
import { useAuth } from '../../context/AuthContext'
import { AppStatusBadge, Badge } from '../../components/common/UI'
import { formatDistanceToNow } from 'date-fns'

const STATUS_COLORS = {
  APPLIED: '#3b82f6', UNDER_REVIEW: '#f59e0b', SHORTLISTED: '#8b5cf6',
  INTERVIEW_SCHEDULED: '#2952ff', OFFERED: '#10b981', REJECTED: '#ef4444', WITHDRAWN: '#94a3b8',
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const [apps, setApps] = useState([])
  const [latest, setLatest] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      applicationAPI.myApplications({ page: 0, size: 5 }),
      internshipAPI.latest(),
    ]).then(([aRes, iRes]) => {
      setApps(aRes.data.data?.content || [])
      setLatest((iRes.data.data || []).slice(0, 3))
    }).finally(() => setLoading(false))
  }, [])

  const statusCounts = apps.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1
    return acc
  }, {})

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }))
  const barData = [
    { name: 'Applied', count: statusCounts.APPLIED || 0 },
    { name: 'Review', count: statusCounts.UNDER_REVIEW || 0 },
    { name: 'Shortlisted', count: statusCounts.SHORTLISTED || 0 },
    { name: 'Offered', count: statusCounts.OFFERED || 0 },
  ]

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="page-title">Welcome Back, {user?.fullName?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's your internship journey at a glance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={FileText}    label="Total Applications" value={apps.length}                        color="brand" />
        <StatCard icon={Clock}       label="Under Review"       value={statusCounts.UNDER_REVIEW || 0}     color="warning" />
        <StatCard icon={Award}       label="Shortlisted"        value={statusCounts.SHORTLISTED || 0}      color="purple" />
        <StatCard icon={CheckCircle} label="Offers Received"    value={statusCounts.OFFERED || 0}          color="success" />
      </div>

      {/* Charts */}
      {apps.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="p-5 card">
            <h2 className="mb-4 section-title">Application Pipeline</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={28}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: 'none', boxShadow: '0 4px 24px -4px rgba(0,0,0,0.12)' }} />
                <Bar dataKey="count" fill="#2952ff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-5 card">
            <h2 className="mb-4 section-title">Status Breakdown</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n.replace(/_/g, ' ')]} contentStyle={{ borderRadius: 12, fontSize: 12, border: 'none' }} />
                <Legend formatter={v => v.replace(/_/g, ' ')} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Applications */}
      <div className="p-5 card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recent Applications</h2>
          <Link to="/student/applications" className="flex items-center gap-1 text-xs text-brand-500 hover:underline">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {apps.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-400">No applications yet.</p>
            <Link to="/student/internships"><button className="mt-3 text-xs btn-primary">Browse Internships</button></Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {apps.map(a => (
              <div key={a.id} className="flex items-center gap-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">{a.internshipTitle}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{a.companyName}</p>
                </div>
                <AppStatusBadge status={a.status} />
                <p className="hidden text-xs text-slate-400 sm:block">
                  {a.appliedAt ? formatDistanceToNow(new Date(a.appliedAt), { addSuffix: true }) : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommended */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recommended For You</h2>
          <Link to="/student/internships" className="flex items-center gap-1 text-xs text-brand-500 hover:underline">
            Browse all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map(i => <InternshipCardComp key={i.id} internship={i} />)}
        </div>
      </div>
    </div>
  )
}
