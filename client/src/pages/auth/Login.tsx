import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuthStore } from '../../store/auth'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const Schema = z.object({
  email: z.email(),
  password: z.string().min(8)
})
type FormData = z.infer<typeof Schema>

export function Login() {
  const { register, handleSubmit, formState: {errors, isSubmitting} } = useForm<FormData>({ resolver: zodResolver(Schema) })
  const login = useAuthStore(s => s.login)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname || '/'

  async function onSubmit(data: FormData) {
    try {
      await login(data.email, data.password)
      toast.success('Welcome back!')
      navigate(from, { replace: true })
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Login failed')
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Sign in</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input className="input input-bordered w-full" placeholder="Email" {...register('email')} />
        {errors.email && <p className="text-error text-sm">{errors.email.message}</p>}

        <input className="input input-bordered w-full" type="password" placeholder="Password" {...register('password')} />
        {errors.password && <p className="text-error text-sm">{errors.password.message}</p>}

        <button className="btn btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-3 text-sm">
        No account? <Link to="/register" className="link">Register</Link>
      </p>
    </div>
  )
}
