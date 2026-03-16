import { useParams, useNavigate, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { MapPin, Clock, DollarSign, Users, Calendar, ArrowLeft, ExternalLink, Wifi, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../components/common/Navbar'
import { Button, Badge, Spinner, Avatar, AppStatusBadge } from '../components/common/UI'
import { internshipAPI, applicationAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { format } from 'date-fns'

export default function InternshipDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [internship, setInternship] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')

  useEffect(() => {
    internshipAPI.getById(id)
      .then(r => setInternship(r.data.data))
      .catch(() => toast.error('Internship not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    if (!user) { navigate('/login'); return }
    setApplying(true)
    try {
      await applicationAPI.apply({ internshipId: parseInt(id), coverLetter })
      toast.success('Application submitted! 🎉')
      setInternship(i => ({ ...i, alreadyApplied: true }))
      setShowApplyModal(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )

  if (!internship) return null

  const stipend = internship.stipendMin
    ? `${internship.stipendCurrency || '₹'}${Number(internship.stipendMin).toLocaleString()}${internship.stipendMax ? ` – ${Number(internship.stipendMax).toLocaleString()}` : ''}/mo`
    : 'Unpaid'

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <div className="card p-6">
              <div className="flex items-start gap-4">
                <Avatar name={internship.companyName} src={internship.companyLogo} size="xl" className="rounded-2xl shrink-0" />
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{internship.title}</h1>
                  <Link to={`/internships?company=${internship.companyId}`}
                    className="text-sm text-brand-500 hover:underline flex items-center gap-1">
                    {internship.companyName} <ExternalLink className="w-3 h-3" />
                  </Link>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge variant={internship.workMode === 'REMOTE' ? 'success' : internship.workMode === 'HYBRID' ? 'warning' : 'info'}>
                      {internship.workMode === 'REMOTE' && <Wifi className="w-2.5 h-2.5" />}
                      {internship.workMode}
                    </Badge>
                    {internship.domain && <Badge variant="brand">{internship.domain}</Badge>}
                    {internship.type === 'PART_TIME' && <Badge variant="warning">Part-time</Badge>}
                    {internship.companyVerificationStatus === 'VERIFIED' && <Badge variant="success">✓ Verified</Badge>}
                  </div>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100 dark:border-zinc-800">
                {[
                  { icon: MapPin,   label: 'Location',  val: internship.location },
                  { icon: DollarSign, label: 'Stipend', val: stipend },
                  { icon: Clock,    label: 'Duration',  val: internship.durationMonths ? `${internship.durationMonths} months` : 'TBD' },
                  { icon: Users,    label: 'Openings',  val: internship.openings || 'Not specified' },
                ].map(m => (
                  <div key={m.label} className="text-center">
                    <m.icon className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                    <p className="text-xs text-slate-400 dark:text-slate-500">{m.label}</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{m.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {internship.description && (
              <div className="card p-6">
                <h2 className="section-title mb-3">About the Internship</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{internship.description}</p>
              </div>
            )}

            {/* Responsibilities */}
            {internship.responsibilities && (
              <div className="card p-6">
                <h2 className="section-title mb-3">Responsibilities</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{internship.responsibilities}</p>
              </div>
            )}

            {/* Requirements */}
            {internship.requirements && (
              <div className="card p-6">
                <h2 className="section-title mb-3">Requirements</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{internship.requirements}</p>
              </div>
            )}

            {/* Skills */}
            {internship.requiredSkills?.length > 0 && (
              <div className="card p-6">
                <h2 className="section-title mb-3">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {internship.requiredSkills.map(s => (
                    <span key={s} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm text-slate-600 dark:text-slate-300">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply card */}
            <div className="card p-5 sticky top-20">
              <div className="space-y-3 mb-5">
                {internship.startDate && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Start Date</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{format(new Date(internship.startDate), 'MMM d, yyyy')}</span>
                  </div>
                )}
                {internship.applicationDeadline && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Apply by</span>
                    <span className="font-medium text-red-500">{format(new Date(internship.applicationDeadline), 'MMM d, yyyy')}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Applications</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{internship.applicationCount || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Views</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{internship.viewCount || 0}</span>
                </div>
              </div>

              {internship.alreadyApplied ? (
                <div className="text-center py-3">
                  <Badge variant="success" className="text-sm px-4 py-2">✓ Applied</Badge>
                  <p className="text-xs text-slate-400 mt-2">You've already applied</p>
                </div>
              ) : internship.status !== 'ACTIVE' ? (
                <div className="text-center py-3">
                  <Badge variant="danger">Closed</Badge>
                </div>
              ) : (
                <Button className="w-full" onClick={() => setShowApplyModal(true)}>
                  Apply Now
                </Button>
              )}

              {!user && (
                <p className="text-xs text-center text-slate-400 mt-2">
                  <Link to="/login" className="text-brand-500 hover:underline">Login</Link> to apply
                </p>
              )}
            </div>

            {/* Company card */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">About the Company</h3>
              <div className="flex items-center gap-3 mb-3">
                <Avatar name={internship.companyName} src={internship.companyLogo} size="md" className="rounded-xl" />
                <div>
                  <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{internship.companyName}</p>
                  <p className="text-xs text-slate-400">{internship.companyIndustry}</p>
                </div>
              </div>
              {internship.companyCity && (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />{internship.companyCity}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={e => e.target === e.currentTarget && setShowApplyModal(false)}>
          <div className="card p-6 w-full max-w-lg animate-scale-in">
            <h2 className="section-title mb-4">Apply for {internship.title}</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Cover Letter (optional)</label>
                <textarea
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  rows={5}
                  placeholder="Tell the company why you're a great fit..."
                  className="input resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <Button variant="secondary" className="flex-1" onClick={() => setShowApplyModal(false)}>Cancel</Button>
              <Button className="flex-1" loading={applying} onClick={handleApply}>Submit Application</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
