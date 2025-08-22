import { useEffect, useState } from 'react'
import { searchKB, type Article } from '../../api/endpoints'
import toast from 'react-hot-toast'

export function KBSearch() {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Article[]>([])

  async function onSearch(e?: React.FormEvent) {
    e?.preventDefault()
    if (!q.trim()) return
    try {
      setLoading(true)
      const items = await searchKB(q.trim())
      setResults(items)
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // optional: pre-load with a default demo query
  }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Knowledge Base</h1>
      <form onSubmit={onSearch} className="flex gap-2">
        <input className="input input-bordered w-full" placeholder="Search articles (e.g., refund, login, shipping)…" value={q} onChange={e=>setQ(e.target.value)} />
        <button className={`btn btn-primary ${loading ? 'loading' : ''}`} disabled={loading}>Search</button>
      </form>

      <div className="space-y-3">
        {results.length === 0 && !loading && <div className="opacity-70">No results.</div>}
        {results.map(a => (
          <div key={a._id} className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="card-title">{a.title}</h3>
              <p className="line-clamp-3 opacity-80">{a.body}</p>
              <div className="flex gap-2 mt-2">
                {a.tags?.map(t => <span key={t} className="badge badge-outline">{t}</span>)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
