import { Link } from 'react-router-dom'
import { ArrowRight, Search, Zap, Shield, TrendingUp, Users, Briefcase, Star } from 'lucide-react'
import { useState, useEffect } from 'react'
import Navbar from '../components/common/Navbar'
import InternshipCard from '../components/common/InternshipCard'
import { Button, Spinner } from '../components/common/UI'
import { internshipAPI } from '../services/api'

const DOMAINS = ['Technology', 'Marketing', 'Design', 'Finance', 'HR', 'Operations', 'Data Science', 'Sales']

const FEATURES = [
  { icon: Search,    title: 'Smart Search',      desc: 'Filter by domain, location, stipend, work mode and more.' },
  { icon: Zap,       title: 'Instant Apply',     desc: 'Apply with your saved profile and resume in one click.' },
  { icon: Shield,    title: 'Verified Companies', desc: 'All companies are verified by our admin team.' },
  { icon: TrendingUp, title: 'Track Progress',   desc: 'Monitor application status in real-time on your dashboard.' },
]

const STATS = [
  { value: '10,000+', label: 'Active Students' },
  { value: '500+',    label: 'Partner Companies' },
  { value: '2,000+',  label: 'Internships Posted' },
  { value: '95%',     label: 'Placement Rate' },
]

export default function LandingPage() {
  const [latest, setLatest] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQ, setSearchQ] = useState('')

  useEffect(() => {
    internshipAPI.latest()
      .then(r => setLatest(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-20 overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-brand-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 pb-28">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute rounded-full -top-40 -right-40 w-96 h-96 bg-brand-100/40 dark:bg-brand-950/20 blur-3xl" />
          <div className="absolute rounded-full -bottom-20 -left-20 w-72 h-72 bg-sky-100/40 dark:bg-sky-950/20 blur-3xl" />
        </div>

        <div className="relative max-w-5xl px-4 mx-auto text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/40 border border-brand-100 dark:border-brand-900 text-brand-600 dark:text-brand-400 text-xs font-semibold mb-6 animate-fade-in">
            <Star className="w-3 h-3" />
            India's #1 Internship Platform
          </div>

          <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl text-slate-900 dark:text-white animate-slide-up" style={{ lineHeight: 1.1 }}>
            Launch Your Career<br />
            <span className="text-brand-500">The Right Way</span>
          </h1>

          <p className="max-w-2xl mx-auto mb-10 text-lg text-slate-500 dark:text-slate-400 animate-fade-in">
            Discover thousands of internships at top companies. Apply with ease, track your progress, and land your dream role.
          </p>

          {/* Search */}
          <div className="flex flex-col max-w-xl gap-3 mx-auto mb-12 sm:flex-row animate-slide-up">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                placeholder="Search internships, companies, skills..."
                className="h-12 pl-10 input"
              />
            </div>
            <Link to={`/internships${searchQ ? `?keyword=${searchQ}` : ''}`}>
              <Button size="lg" className="w-full h-12 sm:w-auto">
                Search <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Domain tags */}
          <div className="flex flex-wrap justify-center gap-2 animate-fade-in">
            {DOMAINS.map(d => (
              <Link key={d} to={`/internships?domain=${d}`}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-medium text-slate-600 dark:text-slate-400 hover:border-brand-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors shadow-sm">
                {d}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50">
        <div className="grid max-w-5xl grid-cols-2 gap-8 px-4 py-10 mx-auto sm:grid-cols-4">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-brand-500">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl px-4 py-24 mx-auto sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="mb-3 text-3xl font-bold text-slate-900 dark:text-white">Everything you need</h2>
          <p className="text-slate-500 dark:text-slate-400">Powerful tools for students and companies alike</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(f => (
            <div key={f.title} className="p-5 transition-shadow duration-200 card hover:shadow-card-hover">
              <div className="flex items-center justify-center w-10 h-10 mb-4 rounded-xl bg-brand-50 dark:bg-brand-950/40">
                <f.icon className="w-5 h-5 text-brand-500" />
              </div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1.5">{f.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest internships */}
      <section className="max-w-5xl px-4 pb-24 mx-auto sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Latest Internships</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Fresh opportunities just posted</p>
          </div>
          <Link to="/internships"><Button variant="secondary" size="sm">View all <ArrowRight className="w-3.5 h-3.5" /></Button></Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map(i => <InternshipCard key={i.id} internship={i} />)}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-500">
        <div className="max-w-2xl px-4 mx-auto text-center">
          <h2 className="mb-4 text-3xl font-bold text-white">Ready to get started?</h2>
          <p className="mb-8 text-brand-100">Join thousands of students already finding their dream internships.</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/register?role=STUDENT">
              <Button variant="secondary" size="lg" className="bg-white text-brand-600 hover:bg-brand-50">
                <Users className="w-4 h-4" /> I'm a Student
              </Button>
            </Link>
            <Link to="/register?role=COMPANY">
              <Button size="lg" className="text-white border bg-brand-600 hover:bg-brand-700 border-brand-400">
                <Briefcase className="w-4 h-4" /> Post Internships
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 dark:border-zinc-800">
        <div className="max-w-5xl px-4 mx-auto text-sm text-center text-slate-400 dark:text-zinc-600">
          © {new Date().getFullYear()} InternLink. Made with ❤️ by Ankit Singh.
        </div>
      </footer>
    </div>
  )
}
