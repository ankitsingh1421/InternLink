import { Link } from 'react-router-dom'
import { MapPin, Clock, DollarSign, Wifi, Building2, Calendar } from 'lucide-react'
import { Badge, Avatar } from './UI'
import { formatDistanceToNow } from 'date-fns'
import { clsx } from 'clsx'

const WORK_MODE_COLORS = {
  REMOTE: 'success',
  ONSITE: 'info',
  HYBRID: 'warning',
}

export default function InternshipCard({ internship, compact = false }) {
  const {
    id, title, companyName, companyLogo, location, workMode, type,
    domain, stipendMin, stipendMax, stipendCurrency, durationMonths,
    createdAt, applicationDeadline, requiredSkills = [], alreadyApplied,
  } = internship

  const stipend = stipendMin && stipendMax
    ? `${stipendCurrency || '₹'}${Number(stipendMin).toLocaleString()} – ${Number(stipendMax).toLocaleString()}/mo`
    : stipendMin ? `${stipendCurrency || '₹'}${Number(stipendMin).toLocaleString()}/mo`
    : 'Unpaid'

  return (
    <Link to={`/internships/${id}`} className="block group">
      <div className="card p-5 group-hover:shadow-card-hover group-hover:-translate-y-0.5 transition-all duration-200">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <Avatar name={companyName} src={companyLogo} size="md" className="shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm leading-tight line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
              <Building2 className="w-3 h-3" />{companyName}
            </p>
          </div>
          {alreadyApplied && (
            <Badge variant="success" className="shrink-0">Applied</Badge>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <Badge variant={WORK_MODE_COLORS[workMode] || 'default'}>
            {workMode === 'REMOTE' && <Wifi className="w-2.5 h-2.5" />}
            {workMode}
          </Badge>
          {domain && <Badge variant="brand">{domain}</Badge>}
          {type === 'PART_TIME' && <Badge variant="warning">Part-time</Badge>}
        </div>

        {/* Meta */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{location}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <DollarSign className="w-3 h-3 shrink-0" />
            <span>{stipend}</span>
          </div>
          {durationMonths && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="w-3 h-3 shrink-0" />
              <span>{durationMonths} month{durationMonths > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {/* Skills */}
        {!compact && requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {requiredSkills.slice(0, 3).map(s => (
              <span key={s} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-slate-400">
                {s}
              </span>
            ))}
            {requiredSkills.length > 3 && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-500">
                +{requiredSkills.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-zinc-800">
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {createdAt ? formatDistanceToNow(new Date(createdAt), { addSuffix: true }) : ''}
          </span>
          {applicationDeadline && (
            <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
              <Calendar className="w-2.5 h-2.5" />
              <span>Deadline: {new Date(applicationDeadline).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
