import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, X } from 'lucide-react'
import { internshipAPI } from '../../services/api'
import { Button, Input, Textarea, Select } from '../../components/common/UI'

const schema = z.object({
  title:               z.string().min(3, 'Title is required'),
  description:         z.string().min(10, 'Description is required'),
  requirements:        z.string().optional(),
  responsibilities:    z.string().optional(),
  location:            z.string().min(2, 'Location is required'),
  domain:              z.string().min(1, 'Domain is required'),
  workMode:            z.enum(['ONSITE','REMOTE','HYBRID']),
  type:                z.enum(['FULL_TIME','PART_TIME']),
  stipendMin:          z.coerce.number().min(0).optional(),
  stipendMax:          z.coerce.number().min(0).optional(),
  stipendCurrency:     z.string().default('INR'),
  durationMonths:      z.coerce.number().min(1).max(24),
  openings:            z.coerce.number().min(1),
  startDate:           z.string().optional(),
  applicationDeadline: z.string().optional(),
  status:              z.enum(['ACTIVE','DRAFT','CLOSED']),
})

const DOMAINS = ['Technology','Marketing','Design','Finance','HR','Operations','Data Science','Sales','Content Writing','Legal','Engineering','Research']

export default function PostInternship() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [loading, setLoading] = useState(isEdit)
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { workMode: 'ONSITE', type: 'FULL_TIME', status: 'ACTIVE', stipendCurrency: 'INR' },
  })

  useEffect(() => {
    if (isEdit) {
      internshipAPI.getById(id)
        .then(r => {
          const i = r.data.data
          reset({
            title: i.title, description: i.description, requirements: i.requirements || '',
            responsibilities: i.responsibilities || '', location: i.location, domain: i.domain,
            workMode: i.workMode, type: i.type, stipendMin: i.stipendMin || '',
            stipendMax: i.stipendMax || '', stipendCurrency: i.stipendCurrency || 'INR',
            durationMonths: i.durationMonths, openings: i.openings || 1,
            startDate: i.startDate || '', applicationDeadline: i.applicationDeadline || '',
            status: i.status,
          })
          setSkills(i.requiredSkills || [])
        })
        .finally(() => setLoading(false))
    }
  }, [id, isEdit, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, requiredSkills: skills }
      if (isEdit) {
        await internshipAPI.update(id, payload)
        toast.success('Internship updated!')
      } else {
        await internshipAPI.create(payload)
        toast.success('Internship posted! 🎉')
      }
      navigate('/company/internships')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save internship')
    }
  }

  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) { setSkills(prev => [...prev, s]); setSkillInput('') }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-brand-200 border-t-brand-500 rounded-full animate-spin" /></div>

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2 rounded-xl">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Internship' : 'Post Internship'}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isEdit ? 'Update the internship details' : 'Fill in details to attract the best candidates'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Basic info */}
        <div className="card p-5 space-y-4">
          <h2 className="section-title">Basic Information</h2>
          <Input label="Internship Title *" placeholder="e.g. Frontend Developer Intern" error={errors.title?.message} {...register('title')} />

          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Domain *" error={errors.domain?.message} {...register('domain')}>
              <option value="">Select domain</option>
              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
            </Select>
            <Select label="Work Mode" {...register('workMode')}>
              <option value="ONSITE">On-site</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
            </Select>
            <Select label="Type" {...register('type')}>
              <option value="FULL_TIME">Full-time</option>
              <option value="PART_TIME">Part-time</option>
            </Select>
            <Input label="Location *" placeholder="e.g. Bangalore, India" error={errors.location?.message} {...register('location')} />
          </div>

          <Textarea label="Description *" rows={5} placeholder="Describe the internship role, company culture, and what interns will do..." error={errors.description?.message} {...register('description')} />
          <Textarea label="Responsibilities" rows={4} placeholder="List the key responsibilities..." {...register('responsibilities')} />
          <Textarea label="Requirements" rows={4} placeholder="Skills, qualifications, and experience needed..." {...register('requirements')} />
        </div>

        {/* Compensation & Duration */}
        <div className="card p-5 space-y-4">
          <h2 className="section-title">Compensation & Duration</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <Input label="Stipend Min (₹/mo)" type="number" placeholder="5000" {...register('stipendMin')} />
            <Input label="Stipend Max (₹/mo)" type="number" placeholder="15000" {...register('stipendMax')} />
            <Select label="Currency" {...register('stipendCurrency')}>
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </Select>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Input label="Duration (months) *" type="number" min="1" max="24" placeholder="3" error={errors.durationMonths?.message} {...register('durationMonths')} />
            <Input label="Openings *" type="number" min="1" placeholder="2" error={errors.openings?.message} {...register('openings')} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Start Date" type="date" {...register('startDate')} />
            <Input label="Application Deadline" type="date" {...register('applicationDeadline')} />
          </div>
        </div>

        {/* Skills */}
        <div className="card p-5 space-y-4">
          <h2 className="section-title">Required Skills</h2>
          <div className="flex gap-2">
            <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Add skill (press Enter)" className="input flex-1" />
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
            {skills.length === 0 && <p className="text-xs text-slate-400">No skills added yet</p>}
          </div>
        </div>

        {/* Status */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Visibility</h2>
          <Select label="Status" {...register('status')}>
            <option value="ACTIVE">Active – Visible to students</option>
            <option value="DRAFT">Draft – Not visible yet</option>
            <option value="CLOSED">Closed – No longer accepting</option>
          </Select>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button type="button" variant="secondary" className="flex-1" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>
            {isEdit ? 'Update Internship' : 'Post Internship'}
          </Button>
        </div>
      </form>
    </div>
  )
}
