import { useEffect, useState } from 'react'
import { getConfig, updateConfig, type AppConfig } from '../../api/endpoints'
import toast from 'react-hot-toast'

export function AdminConfig() {
  const [cfg, setCfg] = useState<AppConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      const c = await getConfig()
      setCfg(c)
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Failed to load config')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function onSave() {
    if (!cfg) return
    try {
      setSaving(true)
      const next = await updateConfig(cfg)
      setCfg(next)
      toast.success('Settings saved')
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex items-center gap-2"><span className="loading loading-spinner" /> Loading settings…</div>
  if (!cfg) return <div className="alert alert-error">Config not found</div>

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <div className="form-control">
        <label className="label cursor-pointer">
          <span className="label-text">Auto-close enabled</span>
          <input type="checkbox" className="toggle" checked={cfg.autoCloseEnabled} onChange={e=>setCfg({...cfg, autoCloseEnabled: e.target.checked})} />
        </label>
      </div>

      <div>
        <label className="label"><span className="label-text">Confidence threshold ({cfg.confidenceThreshold.toFixed(2)})</span></label>
        <input type="range" min={0} max={1} step={0.01}
          className="range"
          value={cfg.confidenceThreshold}
          onChange={e=>setCfg({...cfg, confidenceThreshold: Number(e.target.value)})} />
      </div>

      <div>
        <label className="label"><span className="label-text">SLA hours</span></label>
        <input type="number" className="input input-bordered w-40"
          value={cfg.slaHours}
          onChange={e=>setCfg({...cfg, slaHours: Number(e.target.value || 0)})} />
      </div>

      <button className={`btn btn-primary ${saving ? 'loading' : ''}`} onClick={onSave} disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  )
}
