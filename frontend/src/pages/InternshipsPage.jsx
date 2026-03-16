import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Navbar from '../components/common/Navbar'
import InternshipCard from '../components/common/InternshipCard'
import { Button, Select, SkeletonCard, EmptyState, Spinner } from '../components/common/UI'
import { internshipAPI } from '../services/api'
import { Briefcase } from 'lucide-react'

const DOMAINS = ['', 'Technology', 'Marketing', 'Design', 'Finance', 'HR', 'Operations', 'Data Science', 'Sales', 'Content Writing', 'Legal']

export default function InternshipsPage({ embedded }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: '',
    domain: searchParams.get('domain') || '',
    workMode: '',
    type: '',
    sort: 'latest',
  })

  const fetch = useCallback(async (p = 0) => {
    setLoading(true)
    try {
      const params = { page: p, size: 12 }
      if (filters.keyword) params.keyword = filters.keyword
      if (filters.location) params.location = filters.location
      if (filters.domain) params.domain = filters.domain
      if (filters.workMode) params.workMode = filters.workMode
      if (filters.type) params.type = filters.type
      params.sort = filters.sort
      const res = await internshipAPI.search(params)
      const data = res.data.data
      setInternships(p === 0 ? data.content : prev => [...prev, ...data.content])
      setTotal(data.totalElements)
      setPage(p)
    } catch {
      setInternships([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetch(0) }, [fetch])

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val }))
  const clearFilters = () => setFilters({ keyword: '', location: '', domain: '', workMode: '', type: '', sort: 'latest' })
  const hasFilters = filters.keyword || filters.location || filters.domain || filters.workMode || filters.type

  const content = (
    <div className={embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}>
      {/* Search bar */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={filters.keyword}
            onChange={e => setFilter('keyword', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetch(0)}
            placeholder="Search by title, skill, company..."
            className="input pl-10"
          />
        </div>
        <Button variant="secondary" onClick={() => setShowFilters(f => !f)}>
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </Button>
        <Button onClick={() => fetch(0)}>Search</Button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-5 mb-6 animate-slide-up">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <Select value={filters.domain} onChange={e => setFilter('domain', e.target.value)} label="Domain">
              {DOMAINS.map(d => <option key={d} value={d}>{d || 'All Domains'}</option>)}
            </Select>
            <Select value={filters.workMode} onChange={e => setFilter('workMode', e.target.value)} label="Work Mode">
              <option value="">All</option>
              <option value="ONSITE">On-site</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </Select>
            <Select value={filters.type} onChange={e => setFilter('type', e.target.value)} label="Type">
              <option value="">All</option>
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
            </Select>
            <div className="space-y-1.5">
              <label className="label">Location</label>
              <input value={filters.location} onChange={e => setFilter('location', e.target.value)} placeholder="e.g. Mumbai" className="input" />
            </div>
            <Select value={filters.sort} onChange={e => setFilter('sort', e.target.value)} label="Sort by">
              <option value="latest">Latest</option>
              <option value="stipend">Highest Stipend</option>
              <option value="views">Most Popular</option>
            </Select>
          </div>
          {hasFilters && (
            <button onClick={clearFilters} className="mt-3 flex items-center gap-1.5 text-xs text-red-500 hover:underline">
              <X className="w-3 h-3" /> Clear filters
            </button>
          )}
        </div>
      )}

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
          {total} internship{total !== 1 ? 's' : ''} found
          {filters.keyword && <span> for "<strong>{filters.keyword}</strong>"</span>}
        </p>
      )}

      {/* Grid */}
      {loading && page === 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : internships.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No internships found"
          description="Try adjusting your filters or search terms"
          action={hasFilters && <Button variant="secondary" size="sm" onClick={clearFilters}>Clear Filters</Button>}
        />
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {internships.map(i => <InternshipCard key={i.id} internship={i} />)}
          </div>
          {internships.length < total && (
            <div className="flex justify-center mt-10">
              <Button variant="secondary" onClick={() => fetch(page + 1)} loading={loading}>
                Load more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )

  if (embedded) return content
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <Navbar />
      <div className="border-b border-slate-100 dark:border-zinc-800 py-8 bg-slate-50 dark:bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Browse Internships</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Discover opportunities across all domains</p>
        </div>
      </div>
      {content}
    </div>
  )
}
