import { useState, useEffect } from 'react'
import { Brain, Save, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import PageHeader from '../../components/ui/PageHeader'
import LogisticsChat from '../../components/ia/LogisticsChat'
import { supabase } from '../../lib/supabase'

const TONES = ['Operational', 'Executive', 'Technical', 'Compliance']

export default function LogiPulseAI() {
  const { session, refreshContexto } = useAuth()
  const toast = useToast()
  const empresaId = session?.empresa_id

  const [form, setForm] = useState({
    descripcion: '', flota: '', lanes: '', carriers: '', tono: 'Operational', compliance: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    supabase.from('empresas').select('contexto_ia').eq('id', empresaId).maybeSingle()
      .then(({ data }) => {
        const ctx = data?.contexto_ia ?? {}
        setForm({
          descripcion: ctx.descripcion ?? '',
          flota: ctx.flota ?? ctx.servicios ?? '',
          lanes: ctx.lanes ?? ctx.audiencia ?? '',
          carriers: ctx.carriers ?? '',
          tono: ctx.tono ?? 'Operational',
          compliance: ctx.compliance ?? ctx.keywords ?? '',
        })
        setLoading(false)
      })
  }, [empresaId])

  const save = async () => {
    if (!empresaId) return
    setSaving(true)
    const contexto_ia = {
      descripcion: form.descripcion,
      flota: form.flota,
      lanes: form.lanes,
      carriers: form.carriers,
      tono: form.tono,
      compliance: form.compliance,
    }
    const { error } = await supabase.from('empresas').update({ contexto_ia }).eq('id', empresaId)
    setSaving(false)
    if (error) { toast.error('Failed to save'); return }
    toast.success('Logistics context updated')
    refreshContexto?.()
  }

  const contexto_ia = {
    descripcion: form.descripcion,
    flota: form.flota,
    lanes: form.lanes,
    carriers: form.carriers,
    tono: form.tono,
    compliance: form.compliance,
  }

  if (!empresaId) {
    return (
      <div className="panel text-center py-16">
        <p className="font-semibold text-text-primary">No company assigned</p>
        <p className="text-sm text-text-muted mt-1">AI context is configured per tenant.</p>
      </div>
    )
  }

  if (loading) {
    return <div className="panel animate-pulse h-64" />
  }

  return (
    <div>
      <PageHeader
        title="LogiPulse AI"
        description="Operational context and Gemini logistics assistant"
        breadcrumbs={['Settings', 'LogiPulse AI']}
        actions={
          <button type="button" onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save context
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="panel space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <div className="w-10 h-10 rounded-lg bg-accent-light flex items-center justify-center">
              <Brain size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold text-text-primary">{session?.empresa_nombre}</p>
              <p className="text-xs text-text-muted">Profile injected into the assistant</p>
            </div>
          </div>

          {[
            { key: 'descripcion', label: 'Operational description', rows: 3 },
            { key: 'flota', label: 'Fleet and transport modes', rows: 2 },
            { key: 'lanes', label: 'Primary lanes / corridors', rows: 2 },
            { key: 'carriers', label: 'Key carriers', rows: 2 },
            { key: 'compliance', label: 'Compliance / customs requirements', rows: 2 },
          ].map(({ key, label, rows }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <textarea
                className="input"
                rows={rows}
                value={form[key]}
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
              />
            </div>
          ))}

          <div>
            <label className="label">Response tone</label>
            <select className="input" value={form.tono} onChange={e => setForm(p => ({ ...p, tono: e.target.value }))}>
              {TONES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <LogisticsChat
          contexto_ia={contexto_ia}
          empresaId={empresaId}
          empresaNombre={session?.empresa_nombre}
        />
      </div>
    </div>
  )
}
