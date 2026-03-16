import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Upload, FileText, ExternalLink, Plus, X } from 'lucide-react'
import { studentAPI } from '../../services/api'
import { Button, Input, Textarea, Spinner, Avatar } from '../../components/common/UI'
import { useAuth } from '../../context/AuthContext'

export default function StudentProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const fileBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
  const normalizedResumeUrl = profile?.resumeUrl?.includes('/uploads/')
    ? profile.resumeUrl.replace('/uploads/', '/files/view/')
    : profile?.resumeUrl
  const resumeUrl = normalizedResumeUrl
    ? (normalizedResumeUrl.startsWith('http')
      ? normalizedResumeUrl
      : `${fileBaseUrl}${normalizedResumeUrl.startsWith('/') ? '' : '/'}${normalizedResumeUrl}`)
    : null

  useEffect(() => {
    studentAPI.getProfile()
      .then(r => {
        const p = r.data.data
        setProfile(p)
        setSkills(p.skills || [])
        reset({
          university: p.university || '',
          degree: p.degree || '',
          major: p.major || '',
          graduationYear: p.graduationYear || '',
          bio: p.bio || '',
          linkedinUrl: p.linkedinUrl || '',
          githubUrl: p.githubUrl || '',
          portfolioUrl: p.portfolioUrl || '',
          location: p.location || '',
          gpa: p.gpa || '',
        })
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [reset])

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const res = await studentAPI.updateProfile({ ...data, skills })
      setProfile(res.data.data)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await studentAPI.uploadResume(file)
      const url = res.data.data.url
      await studentAPI.updateProfile({ ...profile, skills, resumeUrl: url })
      setProfile(p => ({ ...p, resumeUrl: url }))
      toast.success('Resume uploaded!')
    } catch {
      toast.error('Failed to upload resume')
    } finally {
      setUploading(false)
    }
  }

  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s])
      setSkillInput('')
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Keep your profile up to date for better opportunities</p>
      </div>

      {/* Avatar + resume */}
      <div className="card p-5 flex items-center gap-5">
        <Avatar name={user?.fullName} size="xl" />
        <div className="flex-1">
          <p className="font-semibold text-slate-800 dark:text-slate-200">{user?.fullName}</p>
          <p className="text-sm text-slate-400">{user?.email}</p>
          <div className="flex items-center gap-3 mt-3">
            {resumeUrl ? (
              <a href={resumeUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm"><FileText className="w-3.5 h-3.5" /> View Resume <ExternalLink className="w-3 h-3" /></Button>
              </a>
            ) : (
              <span className="text-xs text-slate-400">No resume uploaded</span>
            )}
            <label className="cursor-pointer">
              <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} />
              <Button variant="outline" size="sm" as="span" loading={uploading}>
                <Upload className="w-3.5 h-3.5" /> Upload PDF
              </Button>
            </label>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="card p-5 space-y-4">
          <h2 className="section-title">Academic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="University" placeholder="IIT Delhi" error={errors.university?.message} {...register('university')} />
            <Input label="Degree" placeholder="B.Tech" {...register('degree')} />
            <Input label="Major" placeholder="Computer Science" {...register('major')} />
            <Input label="Graduation Year" type="number" placeholder="2025" {...register('graduationYear')} />
            <Input label="GPA / CGPA" type="number" step="0.01" placeholder="8.5" {...register('gpa')} />
            <Input label="Location" placeholder="Mumbai, India" {...register('location')} />
          </div>
          <Textarea label="Bio / About Me" placeholder="Tell companies about yourself..." {...register('bio')} />
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="section-title">Links</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="LinkedIn" placeholder="https://linkedin.com/in/..." {...register('linkedinUrl')} />
            <Input label="GitHub" placeholder="https://github.com/..." {...register('githubUrl')} />
            <Input label="Portfolio" placeholder="https://yoursite.com" {...register('portfolioUrl')} />
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="section-title">Skills</h2>
          <div className="flex gap-2">
            <input
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Add a skill (press Enter)"
              className="input flex-1"
            />
            <Button type="button" variant="secondary" onClick={addSkill}><Plus className="w-4 h-4" /></Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map(s => (
              <span key={s} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 text-sm">
                {s}
                <button type="button" onClick={() => setSkills(prev => prev.filter(sk => sk !== s))}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <Button type="submit" loading={saving} size="lg">Save Profile</Button>
      </form>
    </div>
  )
}
