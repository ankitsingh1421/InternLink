import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Briefcase } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button, Input, Select } from '../../components/common/UI'

const schema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role:     z.enum(['STUDENT', 'COMPANY'], { required_error: 'Select a role' }),
  phone:    z.string().optional(),
})

export default function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'STUDENT' },
  })

  const onSubmit = async (data) => {
    try {
      const user = await registerUser(data)
      toast.success('Account created! Welcome to InternLink 🎉')
      const paths = { STUDENT: '/student/dashboard', COMPANY: '/company/dashboard' }
      navigate(paths[user.role] || '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 mb-4 rounded-2xl bg-brand-500">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create account</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Join thousands on InternLink</p>
        </div>

        <div className="p-6 card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" placeholder="Singh Saab" error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <Input label="Password" type="password" placeholder="Min. 8 characters" error={errors.password?.message} {...register('password')} />
            <Input label="Phone (optional)" type="tel" placeholder="+91 9876543210" error={errors.phone?.message} {...register('phone')} />

            <Select label="I am a..." error={errors.role?.message} {...register('role')}>
              <option value="STUDENT">Student looking for internships</option>
              <option value="COMPANY">Company posting internships</option>
            </Select>

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Create Account
            </Button>
          </form>

          <div className="pt-4 mt-4 text-center border-t border-slate-100 dark:border-zinc-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-500 hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
