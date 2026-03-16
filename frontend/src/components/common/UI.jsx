import { forwardRef } from 'react'
import { clsx } from 'clsx'
import { Loader2 } from 'lucide-react'

// ── Button ────────────────────────────────────────────────────────────────────
export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading, className, children, ...props }, ref
) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary:   'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 shadow-sm focus:ring-2 focus:ring-brand-500/30',
    secondary: 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-zinc-700',
    ghost:     'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800',
    danger:    'bg-red-500 text-white hover:bg-red-600 focus:ring-2 focus:ring-red-500/30',
    outline:   'border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-zinc-800',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm',
    xl: 'px-6 py-3.5 text-base',
    icon: 'p-2',
  }
  return (
    <button ref={ref} className={clsx(base, variants[variant], sizes[size], className)} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
})

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ variant = 'default', children, className }) {
  const variants = {
    default:  'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-slate-300',
    brand:    'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400',
    success:  'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
    warning:  'bg-amber-50  dark:bg-amber-950/40  text-amber-600  dark:text-amber-400',
    danger:   'bg-red-50    dark:bg-red-950/40    text-red-600    dark:text-red-400',
    info:     'bg-sky-50    dark:bg-sky-950/40    text-sky-600    dark:text-sky-400',
    purple:   'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
  }
  return (
    <span className={clsx('badge', variants[variant], className)}>
      {children}
    </span>
  )
}

// ── Input ─────────────────────────────────────────────────────────────────────
export const Input = forwardRef(function Input({ label, error, className, ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <input ref={ref} className={clsx('input', error && 'border-red-400 focus:ring-red-400/30 focus:border-red-400', className)} {...props} />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
})

// ── Textarea ──────────────────────────────────────────────────────────────────
export const Textarea = forwardRef(function Textarea({ label, error, className, ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <textarea ref={ref} rows={4} className={clsx('input resize-none', error && 'border-red-400', className)} {...props} />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
})

// ── Select ────────────────────────────────────────────────────────────────────
export const Select = forwardRef(function Select({ label, error, children, className, ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <select ref={ref} className={clsx('input', error && 'border-red-400', className)} {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
})

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, className, hover, onClick }) {
  return (
    <div onClick={onClick} className={clsx('card p-5', hover && 'card-hover', className)}>
      {children}
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function Skeleton({ className }) {
  return <div className={clsx('skeleton rounded-lg', className)} />
}

export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
          <Icon className="w-7 h-7 text-slate-400 dark:text-zinc-500" />
        </div>
      )}
      <div>
        <p className="font-semibold text-slate-700 dark:text-slate-300">{title}</p>
        {description && <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">{description}</p>}
      </div>
      {action}
    </div>
  )
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md', className }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div className={clsx(sizes[size], 'rounded-full border-2 border-brand-200 dark:border-brand-900 border-t-brand-500 animate-spin', className)} />
  )
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ src, name, size = 'md', className }) {
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' }
  const initials = name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?'
  if (src) return <img src={src} alt={name} className={clsx('rounded-full object-cover', sizes[size], className)} />
  return (
    <div className={clsx('rounded-full bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 flex items-center justify-center font-semibold', sizes[size], className)}>
      {initials}
    </div>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, delta, color = 'brand', loading }) {
  const colors = {
    brand:   'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400',
    success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
    warning: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400',
    info:    'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400',
    purple:  'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
  }
  return (
    <div className="stat-card">
      <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', colors[color])}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</p>
        {loading ? <Skeleton className="h-7 w-20 mt-1" /> : (
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{value}</p>
        )}
        {delta && <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">{delta}</p>}
      </div>
    </div>
  )
}

// ── Application status badge ──────────────────────────────────────────────────
export function AppStatusBadge({ status }) {
  const map = {
    APPLIED:              { label: 'Applied',          variant: 'info' },
    UNDER_REVIEW:         { label: 'Under Review',     variant: 'warning' },
    SHORTLISTED:          { label: 'Shortlisted',      variant: 'purple' },
    INTERVIEW_SCHEDULED:  { label: 'Interview',        variant: 'brand' },
    OFFERED:              { label: 'Offered 🎉',       variant: 'success' },
    REJECTED:             { label: 'Rejected',         variant: 'danger' },
    WITHDRAWN:            { label: 'Withdrawn',        variant: 'default' },
  }
  const s = map[status] || { label: status, variant: 'default' }
  return <Badge variant={s.variant}>{s.label}</Badge>
}
