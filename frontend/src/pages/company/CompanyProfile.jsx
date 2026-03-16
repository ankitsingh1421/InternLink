import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Building2, Globe, MapPin, Upload, CheckCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Input, Textarea, Select, Avatar, Badge, Skeleton } from '@/components/common/UI'
import { companyAPI } from '@/services/api'

export default function CompanyProfile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [uploading, setUploading] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const fileBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
  const normalizedLogoUrl = profile?.logoUrl?.includes('/uploads/')
    ? profile.logoUrl.replace('/uploads/', '/files/view/')
    : profile?.logoUrl
  const logoUrl = normalizedLogoUrl
    ? (normalizedLogoUrl.startsWith('http')
      ? normalizedLogoUrl
      : `${fileBaseUrl}${normalizedLogoUrl.startsWith('/') ? '' : '/'}${normalizedLogoUrl}`)
    : null

  useEffect(() => {
    companyAPI.getProfile()
      .then(r => { setProfile(r.data.data); reset(r.data.data) })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [reset])

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const r = await companyAPI.updateProfile(data)
      setProfile(r.data.data)
      toast.success('Profile updated successfully!')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update profile')
    } finally { setSaving(false) }
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await companyAPI.uploadLogo(file)
      const url = res.data.data.url
      await companyAPI.updateProfile({ ...profile, logoUrl: url })
      setProfile(p => ({ ...p, logoUrl: url }))
      toast.success('Logo updated!')
    } catch { toast.error('Failed to upload logo') }
    finally { setUploading(false) }
  }

  const verStatus = profile?.verificationStatus
  const verBadge = { VERIFIED: 'success', PENDING: 'warning', REJECTED: 'danger' }

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Company Profile</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage your company information visible to students.</p>
      </motion.div>

      {loading ? (
        <div className="card p-6 space-y-4">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
      ) : (
        <motion.form onSubmit={handleSubmit(onSubmit)} className="space-y-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          {/* Logo + Verification */}
          <div className="card p-5 flex items-center gap-5">
            <div className="relative">
              <Avatar name={profile?.companyName} src={logoUrl} size="xl" />
              <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center cursor-pointer hover:bg-brand-600 transition-colors shadow-md">
                <Upload className="w-3.5 h-3.5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
              </label>
            </div>
            <div>
              <p className="font-bold text-lg text-slate-900 dark:text-slate-100">{profile?.companyName}</p>
              <p className="text-sm text-slate-500 mb-2">{profile?.industry}</p>
              {verStatus && (
                <Badge variant={verBadge[verStatus]}>
                  {verStatus === 'VERIFIED' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                  {verStatus}
                </Badge>
              )}
            </div>
          </div>

          {/* Basic Info */}
          <div className="card p-5 space-y-4">
            <h2 className="section-title">Basic Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Company Name *</label>
                <input className="input" {...register('companyName', { required: 'Required' })} />
                {errors.companyName && <p className="text-xs text-red-500 mt-1">{errors.companyName.message}</p>}
              </div>
              <div>
                <label className="label">Industry</label>
                <select className="input" {...register('industry')}>
                  <option value="">Select industry</option>
                  {['Technology', 'Finance', 'Healthcare', 'Education', 'E-Commerce', 'Media', 'Consulting', 'Manufacturing', 'Other'].map(i => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Company Size</label>
                <select className="input" {...register('companySize')}>
                  <option value="">Select size</option>
                  {['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'].map(s => (
                    <option key={s} value={s}>{s} employees</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Founded Year</label>
                <input type="number" className="input" placeholder="e.g. 2015" {...register('foundedYear', { min: 1800, max: new Date().getFullYear() })} />
              </div>
              <div>
                <label className="label">Website</label>
                <input className="input" placeholder="https://yourcompany.com" {...register('websiteUrl')} />
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea rows={4} className="input resize-none" placeholder="Tell students about your company..." {...register('description')} />
            </div>
          </div>

          {/* Location */}
          <div className="card p-5 space-y-4">
            <h2 className="section-title flex items-center gap-2"><MapPin className="w-4 h-4" /> Location</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <label className="label">Address</label>
                <input className="input" placeholder="Street address" {...register('address')} />
              </div>
              <div>
                <label className="label">City</label>
                <input className="input" {...register('city')} />
              </div>
              <div>
                <label className="label">Country</label>
                <input className="input" {...register('country')} />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>Save Changes</Button>
          </div>
        </motion.form>
      )}
    </div>
  )
}
