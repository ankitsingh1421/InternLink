import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, Users, TrendingUp, Eye, Plus, ArrowRight, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts'
import { StatCard, SkeletonCard, EmptyState, Badge, AppStatusBadge, Button, Skeleton } from '@/components/common/UI'
import { companyAPI, applicationAPI, internshipAPI } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { formatDistanceToNow } from 'date-fns'

const fade = (d = 0) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: d } })

export default function CompanyDashboard() {
  const { user } = useAuth()
  const [stats, setStats]       = useState(null)
  const [internships, setInternships] = useState([])
  const [recentApps, setRecentApps]   = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      companyAPI.getStats(),
      internshipAPI.my({ page: 0, size: 5 }),
      applicationAPI.companyApps({ page: 0, size: 6 }),
    ]).then(([statsRes, intRes, appRes]) => {
      setStats(statsRes.data.data)
      setInternships(intRes.data.data?.content || [])
      setRecentApps(appRes.data.data?.content || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const pipelineData = [
    { stage: 'Applied',     count: stats?.applied || 0 },
    { stage: 'Reviewing',   count: stats?.underReview || 0 },
    { stage: 'Shortlisted', count: stats?.shortlisted || 0 },
    { stage: 'Interview',   count: stats?.interview || 0 },
    { stage: 'Offered',     count: stats?.offered || 0 },
  ]

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      <motion.div {...fade()}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Company Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage your internship postings and applicants.</p>
          </div>
          <Link to="/company/internships/new">
            <Button><Plus className="w-4 h-4" /> Post Internship</Button>
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div className="grid grid-cols-2 lg:grid-cols-4 gap-4" {...fade(0.05)}>
        <StatCard icon={Briefcase}   label="Active Internships"  value={stats?.activeInternships  ?? 0} color="brand"   loading={loading} />
        <StatCard icon={Users}       label="Total Applications"  value={stats?.totalApplications  ?? 0} color="purple"  loading={loading} />
        <StatCard icon={Eye}         label="Total Views"         value={stats?.totalViews          ?? 0} color="info"    loading={loading} />
        <StatCard icon={TrendingUp}  label="Offers Extended"     value={stats?.offered             ?? 0} color="success" loading={loading} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline chart */}
        <motion.div className="lg:col-span-2 card p-5" {...fade(0.1)}>
          <h2 className="section-title mb-4">Application Pipeline</h2>
          {loading ? <div className="h-52 skeleton rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={pipelineData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
                <Bar dataKey="count" fill="#2952ff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Quick summary */}
        <motion.div className="card p-5 space-y-4" {...fade(0.15)}>
          <h2 className="section-title">Quick Summary</h2>
          {loading ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-8" />) : [
            { label: 'Pending Review',     value: stats?.applied || 0,     color: 'text-amber-600' },
            { label: 'Shortlisted',        value: stats?.shortlisted || 0, color: 'text-purple-600' },
            { label: 'Interviews Scheduled',value: stats?.interview || 0,  color: 'text-blue-600' },
            { label: 'Offers Extended',    value: stats?.offered || 0,     color: 'text-emerald-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-zinc-800 last:border-0">
              <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>
              <span className={`text-lg font-bold ${color}`}>{value}</span>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active internships */}
        <motion.div className="card p-5" {...fade(0.2)}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Your Internships</h2>
            <Link to="/company/internships" className="text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>
          : internships.length === 0 ? (
            <EmptyState icon={Briefcase} title="No internships yet"
              action={<Link to="/company/internships/new"><Button size="sm">Post Your First</Button></Link>}
            />
          ) : (
            <div className="space-y-3">
              {internships.map(i => (
                <Link key={i.id} to={`/company/internships`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{i.title}</p>
                    <p className="text-xs text-slate-500">{i.applicationCount || 0} applicants · {i.location}</p>
                  </div>
                  <Badge variant={i.status === 'ACTIVE' ? 'success' : 'default'}>{i.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent applications */}
        <motion.div className="card p-5" {...fade(0.25)}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Applications</h2>
            <Link to="/company/applications" className="text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? <div className="space-y-3">{[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}</div>
          : recentApps.length === 0 ? (
            <EmptyState icon={Users} title="No applications yet" description="Applications will appear here as students apply" />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {recentApps.map(app => (
                <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{app.studentName}</p>
                    <p className="text-xs text-slate-500 truncate">{app.internshipTitle} · {app.studentUniversity}</p>
                  </div>
                  <AppStatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
