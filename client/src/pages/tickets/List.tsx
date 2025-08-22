import { useEffect, useState } from 'react'
import { listTickets, type Ticket } from '../../api/endpoints'
import { Link } from 'react-router-dom'

function StatusBadge({ status }: { status: Ticket['status'] }) {
  const color =
    status === 'open' ? 'badge-info' :
    status === 'waiting_human' ? 'badge-warning' :
    status === 'resolved' ? 'badge-success' :
    status === 'closed' ? 'badge-neutral' : 'badge-ghost'
  return <span className={`badge ${color} capitalize`}>{status.replace('_',' ')}</span>
}

export function TicketsList() {
  const [items, setItems] = useState<Ticket[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { items } = await listTickets()
        if (mounted) setItems(items)
      } catch (e: any) {
        setError(e?.response?.data?.error?.code || 'Failed to load tickets')
      } finally {
        setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="flex items-center gap-2"><span className="loading loading-spinner" /> Loading tickets…</div>
  if (error) return <div className="alert alert-error">{error}</div>
  if (!items || items.length === 0) {
    return (
      <div className="text-center space-y-3">
        <p>No tickets yet.</p>
        <Link to="/tickets/new" className="btn btn-primary">Create your first ticket</Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">My Tickets</h1>
        <Link to="/tickets/new" className="btn btn-primary">New Ticket</Link>
      </div>

      <div className="overflow-x-auto">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Category</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {items.map(t => (
              <tr key={t._id} className="hover">
                <td>
                  <Link to={`/tickets/${t._id}`} className="link link-hover">{t.title}</Link>
                </td>
                <td><StatusBadge status={t.status} /></td>
                <td className="capitalize">{t.category}</td>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
