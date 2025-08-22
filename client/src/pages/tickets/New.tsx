import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTicket } from '../../api/endpoints'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const Schema = z.object({
  title: z.string().min(4, 'Title is too short'),
  description: z.string().min(10, 'Please describe the issue'),
  attachments: z.string().optional(), // comma-separated URLs
})
type FormData = z.infer<typeof Schema>

export function NewTicket() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(Schema) })
  const navigate = useNavigate()

  async function onSubmit(values: FormData) {
    const attachments = values.attachments
      ? values.attachments.split(',').map(s => s.trim()).filter(Boolean)
      : []
    try {
      const t = await createTicket({ title: values.title, description: values.description, attachments })
      toast.success('Ticket created')
      navigate(`/tickets/${t._id}`)
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Create failed')
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold mb-4">Create a ticket</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input className="input input-bordered w-full" placeholder="Short, clear title" {...register('title')} />
          {errors.title && <p className="text-error text-sm">{errors.title.message}</p>}
        </div>
        <div>
          <textarea className="textarea textarea-bordered w-full h-40" placeholder="Describe the issue…" {...register('description')} />
          {errors.description && <p className="text-error text-sm">{errors.description.message}</p>}
        </div>
        <div>
          <input className="input input-bordered w-full" placeholder="Attachment URLs (comma-separated)" {...register('attachments')} />
          {errors.attachments && <p className="text-error text-sm">{errors.attachments.message}</p>}
        </div>
        <button className={`btn btn-primary ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create ticket'}
        </button>
      </form>
    </div>
  )
}
