import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuthStore } from '../../store/auth'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type FormData = z.infer<typeof Schema>

export function Register() {
  const { register: formRegister, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(Schema)
  })

  const registerUser = useAuthStore(s => s.register)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname || '/'

  async function onSubmit(data: FormData) {
    try {
      await registerUser(data.name, data.email, data.password, 'user')
      toast.success('Account created successfully!')
      navigate(from, { replace: true })
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Registration failed')
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create an account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input className="input input-bordered w-full" placeholder="Name" {...formRegister('name')} />
        {errors.name && <p className="text-error text-sm">{errors.name.message}</p>}

        <input className="input input-bordered w-full" placeholder="Email" {...formRegister('email')} />
        {errors.email && <p className="text-error text-sm">{errors.email.message}</p>}

        <input className="input input-bordered w-full" type="password" placeholder="Password" {...formRegister('password')} />
        {errors.password && <p className="text-error text-sm">{errors.password.message}</p>}

        <button className="btn btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Registering…' : 'Register'}
        </button>
      </form>
      <p className="mt-3 text-sm">
        Already have an account? <Link to="/login" className="link">Sign in</Link>
      </p>
    </div>
  )
}
