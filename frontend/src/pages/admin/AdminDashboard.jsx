import { useEffect, useState } from 'react'
import { Users, Briefcase, FileText, TrendingUp, CheckCircle, Clock, Building2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { adminAPI } from '../../services/api'
import { StatCard, Badge, Spinner } from '../../components/common/UI'

const DOMAIN_COLORS = ['#2952ff','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899','#84cc16']

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.stats()
      .then(r => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>

  const domainData = (stats?.internshipsByDomain || []).map(([name, count], i) => ({
    name: name || 'Other', value: Number(count), color: DOMAIN_COLORS[i % DOMAIN_COLORS.length]
  }))

  const overviewBar = [
    { label: 'Students',     value: stats?.totalStudents || 0,       fill: '#2952ff' },
    { label: 'Companies',    value: stats?.totalCompanies || 0,      fill: '#10b981' },
    { label: 'Internships',  value: stats?.activeInternships || 0,   fill: '#f59e0b' },
    { label: 'Applications', value: stats?.totalApplications || 0,   fill: '#8b5cf6' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Platform overview and management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="Total Students"      value={stats?.totalStudents || 0}      color="brand" />
        <StatCard icon={Building2}   label="Total Companies"     value={stats?.totalCompanies || 0}     color="success" />
        <StatCard icon={Briefcase}   label="Active Internships"  value={stats?.activeInternships || 0}  color="warning" />
        <StatCard icon={FileText}    label="Total Applications"  value={stats?.totalApplications || 0}  color="purple" />
      </div>

      {/* More stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={Clock}       label="Pending Applications" value={stats?.pendingApplications || 0} color="warning" />
        <StatCard icon={Users}       label="Total Users"          value={stats?.totalUsers || 0}           color="info" />
        <StatCard icon={CheckCircle} label="Platform Status"      value="Operational"                      color="success" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="section-title mb-4">Platform Overview</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={overviewBar} barSize={36}>
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {overviewBar.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="section-title mb-4">Internships by Domain</h2>
          {domainData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={domainData} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={2}>
                  {domainData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: 'none' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm text-slate-400">No domain data</div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card p-5">
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <a href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors">
            <Users className="w-5 h-5 text-brand-500" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Manage Users</p>
              <p className="text-xs text-slate-400">Enable / disable accounts</p>
            </div>
          </a>
          <a href="/admin/internships" className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors">
            <Briefcase className="w-5 h-5 text-brand-500" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Review Internships</p>
              <p className="text-xs text-slate-400">Moderate posted internships</p>
            </div>
          </a>
          <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-zinc-800">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">All Systems Normal</p>
              <p className="text-xs text-slate-400">Platform running smoothly</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
