import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, Save, CheckCircle, Loader2, Info } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import { getContextoIA, saveContextoIA } from '../../lib/marketingStorage'

const TONOS = [
  { value: 'Profesional',           desc: 'Formal, estructurado, datos y argumentos sólidos' },
  { value: 'Casual',                desc: 'Cercano, conversacional, sin tecnicismos' },
  { value: 'Técnico',               desc: 'Especializado, terminología de industria' },
  { value: 'Inspirador',            desc: 'Motivacional, historias, emociones' },
  { value: 'Educativo',             desc: 'Pedagógico, paso a paso, ejemplos claros' },
  { value: 'Directo y ejecutivo',   desc: 'Conciso, al punto, orientado a resultados' },
]

export default function EntrenarIA() {
  const { session, refreshContexto } = useAuth()
  const toast    = useToast()
  const empresaId     = session?.empresa_id
  const empresaNombre = session?.empresa_nombre

  const [form, setForm]       = useState({ descripcion: '', servicios: '', audiencia: '', tono: 'Profesional', keywords: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }
    getContextoIA(empresaId).then(ctx => {
      if (ctx) setForm({
        descripcion: ctx.descripcion ?? '',
        servicios:   ctx.servicios   ?? '',
        audiencia:   ctx.audiencia   ?? '',
        tono:        ctx.tono        ?? 'Profesional',
        keywords:    ctx.keywords    ?? '',
      })
      setLoading(false)
    })
  }, [empresaId])

  const cambiar = (k, v) => { setForm(p => ({ ...p, [k]: v })); setSaved(false) }

  const handleGuardar = async () => {
    if (!empresaId) return
    setSaving(true)
    const contexto = {
      descripcion: form.descripcion.trim() || null,
      servicios:   form.servicios.trim()   || null,
      audiencia:   form.audiencia.trim()   || null,
      tono:        form.tono               || null,
      keywords:    form.keywords.trim()    || null,
    }
    const { error } = await saveContextoIA(empresaId, contexto)
    setSaving(false)
    if (error) { toast.error('Error al guardar'); return }
    setSaved(true)
    toast.success('Contexto guardado — la IA lo usará en el próximo chat')
    // Actualizar en session sin hacer logout
    refreshContexto?.(contexto)
  }

  const completo = [form.descripcion, form.servicios, form.audiencia].filter(Boolean).length
  const pct = Math.round((completo / 3) * 100)

  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[1, 2, 3].map(i => <div key={i} className="h-10 rounded-lg bg-bg-tertiary animate-pulse" />)}
      </div>
    )
  }

  if (!empresaId) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
        <p className="text-text-primary font-medium">Sin empresa asignada</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-6 max-w-2xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center shrink-0">
          <Brain size={22} className="text-accent" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-text-primary">LogiPulse AI Assistant</h2>
          <p className="text-sm text-text-muted mt-0.5">
            Configura el contexto operativo de <span className="text-text-primary font-medium">{empresaNombre}</span>.
            La IA usará esta información para análisis logístico, alertas y consultas sobre KPIs.
          </p>
        </div>
      </div>

      {/* Progreso */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-text-secondary">Perfil completado</p>
          <p className="text-xs font-bold text-accent">{pct}%</p>
        </div>
        <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-accent rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        {pct < 100 && (
          <p className="text-xs text-text-muted mt-2 flex items-center gap-1.5">
            <Info size={11} />
            Mientras más completo, más preciso será el contenido generado.
          </p>
        )}
      </div>

      {/* Formulario */}
      <div className="space-y-6">

        {/* Descripción */}
        <div className="card space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">¿Qué hace {empresaNombre}?</h3>
            <p className="text-xs text-text-muted mt-0.5">Una descripción clara de la empresa, su misión y propuesta de valor.</p>
          </div>
          <textarea
            className="input min-h-[88px] resize-none"
            value={form.descripcion}
            onChange={e => cambiar('descripcion', e.target.value)}
            placeholder="Ej. Operador logístico 3PL con red de distribución en México y EE.UU. Gestionamos transporte terrestre, almacenaje y última milla para retail y manufactura."
          />
        </div>

        {/* Servicios */}
        <div className="card space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Servicios o productos principales</h3>
            <p className="text-xs text-text-muted mt-0.5">Lo que venden o hacen. La IA los mencionará de forma natural en el contenido.</p>
          </div>
          <textarea
            className="input min-h-[72px] resize-none"
            value={form.servicios}
            onChange={e => cambiar('servicios', e.target.value)}
            placeholder="Ej. FTL/LTL, cross-docking, freight audit, control tower, integración EDI 214/210, gestión de carriers y SLA de entrega."
          />
        </div>

        {/* Audiencia */}
        <div className="card space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Audiencia objetivo</h3>
            <p className="text-xs text-text-muted mt-0.5">¿A quién le habla esta empresa? La IA adaptará el lenguaje y los ejemplos.</p>
          </div>
          <input
            className="input"
            value={form.audiencia}
            onChange={e => cambiar('audiencia', e.target.value)}
            placeholder="Ej. Directores de logística, transport planners y analistas de supply chain en empresas con flota propia o red 3PL."
          />
        </div>

        {/* Palabras clave */}
        <div className="card space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Palabras o conceptos clave <span className="text-text-muted font-normal">(opcional)</span></h3>
            <p className="text-xs text-text-muted mt-0.5">Términos propios de la marca, metodologías, nombres de productos o frases que la IA debe conocer.</p>
          </div>
          <input
            className="input"
            value={form.keywords}
            onChange={e => cambiar('keywords', e.target.value)}
            placeholder="Ej. OTD, Cost per Mile, dwell time, EDI 214, carrier scorecard, cross-border, TMS/WMS"
          />
        </div>

        {/* Tono */}
        <div className="card space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Tono de comunicación</h3>
            <p className="text-xs text-text-muted mt-0.5">¿Cómo habla la marca? Define el estilo de todos los textos generados.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TONOS.map(t => (
              <button
                key={t.value}
                type="button"
                onClick={() => cambiar('tono', t.value)}
                className={`text-left px-3 py-2.5 rounded-lg border text-xs transition-colors ${
                  form.tono === t.value
                    ? 'border-accent bg-accent/10 text-text-primary'
                    : 'border-border bg-bg-tertiary text-text-muted hover:border-border-strong'
                }`}
              >
                <p className="font-semibold">{t.value}</p>
                <p className="mt-0.5 opacity-70">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Guardar */}
      <div className="flex justify-end pb-6">
        <button
          onClick={handleGuardar}
          disabled={saving}
          className="btn-primary flex items-center gap-2 min-w-[160px] justify-center"
        >
          {saving
            ? <><Loader2 size={15} className="animate-spin" /> Guardando…</>
            : saved
            ? <><CheckCircle size={15} /> Guardado</>
            : <><Save size={15} /> Guardar perfil</>
          }
        </button>
      </div>
    </motion.div>
  )
}
