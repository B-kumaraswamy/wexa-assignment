import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTicket } from '../../api/endpoints'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const Schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  attachments: z.string().optional(), // comma-separated URLs
})
type FormData = z.infer<typeof Schema>

export function TicketCreate() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } =
    useForm<FormData>({ resolver: zodResolver(Schema) })
  const navigate = useNavigate()

  async function onSubmit(values: FormData) {
    try {
      const attachments = values.attachments
        ? values.attachments.split(',').map(s => s.trim()).filter(Boolean)
        : []
      const t = await createTicket({
        title: values.title,
        description: values.description,
        attachments,
      })
      toast.success('Ticket created')
      reset()
      navigate(`/tickets/${t._id}`)
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Failed to create ticket')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create Ticket</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label"><span className="label-text">Title</span></label>
          <input className="input input-bordered w-full" {...register('title')} placeholder="Short summary" />
          {errors.title && <p className="text-error text-sm">{errors.title.message}</p>}
        </div>

        <div>
          <label className="label"><span className="label-text">Description</span></label>
          <textarea className="textarea textarea-bordered w-full h-36" {...register('description')} placeholder="Describe the issue..." />
          {errors.description && <p className="text-error text-sm">{errors.description.message}</p>}
        </div>

        <div>
          <label className="label"><span className="label-text">Attachments (URLs, comma separated)</span></label>
          <input className="input input-bordered w-full" {...register('attachments')} placeholder="https://..., https://..." />
          {errors.attachments && <p className="text-error text-sm">{errors.attachments.message}</p>}
        </div>

        <button className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create'}
        </button>
      </form>
    </div>
  )
}
