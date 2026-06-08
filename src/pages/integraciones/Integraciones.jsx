import { useEffect, useState } from 'react'
import { Loader2, Server, Warehouse, FileInput, Building } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import PageHeader from '../../components/ui/PageHeader'
import StatusBadge from '../../components/ui/StatusBadge'
import { getIntegraciones, upsertIntegracion, PLATFORMS } from '../../lib/integrationsStorage'

const CONFIG = {
  tms: { label: 'TMS', icon: Server, desc: 'Transport Management System', fields: [{ key: 'webhook_url', label: 'API Endpoint', type: 'url' }, { key: 'api_key', label: 'API Key', type: 'password' }] },
  wms: { label: 'WMS', icon: Warehouse, desc: 'Warehouse Management System', fields: [{ key: 'webhook_url', label: 'Endpoint', type: 'url' }, { key: 'access_token', label: 'Token', type: 'password' }] },
  edi: { label: 'EDI', icon: FileInput, desc: 'EDI interchange (210, 214, 856)', fields: [{ key: 'api_key', label: 'ISA ID', type: 'text' }, { key: 'access_token', label: 'Certificate / Key', type: 'password' }] },
  erp: { label: 'ERP', icon: Building, desc: 'Corporate ERP (SAP, Oracle, etc.)', fields: [{ key: 'webhook_url', label: 'Integration URL', type: 'url' }, { key: 'api_secret', label: 'Client Secret', type: 'password' }] },
}

export default function Integraciones() {
  const { session } = useAuth()
  const toast = useToast()
  const empresaId = session?.empresa_id
  const [integraciones, setIntegraciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(null)
  const [forms, setForms] = useState({})

  const cargar = () => {
    if (!empresaId) { setLoading(false); return }
    getIntegraciones(empresaId).then(data => {
      setIntegraciones(data)
      const f = {}
      PLATFORMS.forEach(p => {
        const i = data.find(x => x.plataforma === p) ?? {}
        f[p] = { webhook_url: i.webhook_url ?? '', api_key: i.api_key ?? '', api_secret: i.api_secret ?? '', access_token: i.access_token ?? '' }
      })
      setForms(f)
      setLoading(false)
    })
  }

  useEffect(cargar, [empresaId])

  const guardar = async (plat) => {
    setSaving(plat)
    const { error } = await upsertIntegracion({ empresa_id: empresaId, plataforma: plat, activa: true, ...forms[plat] })
    setSaving(null)
    if (error) { toast.error(error.message); return }
    toast.success(`${CONFIG[plat].label} configured`)
    cargar()
  }

  if (!empresaId) {
    return <div className="panel text-center py-16 text-text-muted">No company assigned.</div>
  }

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-accent" /></div>
  }

  return (
    <div>
      <PageHeader title="Integrations" description="Connect TMS, WMS, EDI, and ERP for your operation" breadcrumbs={['Settings', 'Integrations']} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PLATFORMS.map(plat => {
          const cfg = CONFIG[plat]
          const Icon = cfg.icon
          const connected = integraciones.find(i => i.plataforma === plat)?.activa
          return (
            <div key={plat} className="panel">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-bg-tertiary flex items-center justify-center">
                    <Icon size={18} className="text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">{cfg.label}</p>
                    <p className="text-xs text-text-muted">{cfg.desc}</p>
                  </div>
                </div>
                <StatusBadge variant={connected ? 'success' : 'neutral'} dot>{connected ? 'Connected' : 'Pending'}</StatusBadge>
              </div>
              <div className="space-y-3">
                {cfg.fields.map(field => (
                  <div key={field.key}>
                    <label className="label">{field.label}</label>
                    <input
                      type={field.type}
                      className="input"
                      value={forms[plat]?.[field.key] ?? ''}
                      onChange={e => setForms(p => ({ ...p, [plat]: { ...p[plat], [field.key]: e.target.value } }))}
                    />
                  </div>
                ))}
                <button type="button" onClick={() => guardar(plat)} disabled={saving === plat} className="btn-primary w-full">
                  {saving === plat ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
