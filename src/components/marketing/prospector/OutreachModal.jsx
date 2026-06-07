import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  X, MessageCircle, Briefcase, Mail, Send, Loader2,
  CheckCircle, AlertCircle, Phone, Info,
} from 'lucide-react'
import {
  sendWhatsApp, abrirLinkedIn, abrirEmail,
  saveOutreachLog, updateProspecto, personalizarMensaje,
} from '../../../lib/prospectingStorage'
import { useToast } from '../../ui/Toast'

const CANALES = [
  { id: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle, color: '#25D366' },
  { id: 'linkedin', label: 'LinkedIn',  Icon: Briefcase,     color: '#0077b5' },
  { id: 'email',    label: 'Email',     Icon: Mail,           color: '#6366f1' },
]

const PLANTILLAS = {
  whatsapp: `Hola {{nombre}}, soy [Tu nombre] de [Tu empresa].\n\nVi tu perfil como {{cargo}} en {{empresa}} y me pareció muy interesante.\n\n¿Tienes 15 minutos esta semana para platicar sobre cómo podríamos colaborar?\n\nSaludos`,
  linkedin: `Hola {{nombre}}, me gustaría conectar contigo.\n\nVi tu experiencia como {{cargo}} en {{empresa}} y creo que hay una oportunidad de colaboración interesante.\n\n¿Te parece si platicamos?\n\nSaludos`,
  email:    `Hola {{nombre}},\n\nVi tu perfil como {{cargo}} en {{empresa}} y quería presentarme.\n\nSoy [Tu nombre] de [Tu empresa], nos especializamos en [Tu propuesta de valor].\n\n¿Tienes disponibilidad para una llamada breve esta semana?\n\nQuedo a tu disposición,\n[Tu nombre]`,
}

const VARS = ['{{nombre}}', '{{cargo}}', '{{empresa}}', '{{ubicacion}}']

export default function OutreachModal({ prospectos, empresaId, onClose, onOutreachSent }) {
  const toast = useToast()
  const [canal,   setCanal]   = useState('whatsapp')
  const [mensaje, setMensaje] = useState(PLANTILLAS.whatsapp)
  const [asunto,  setAsunto]  = useState('Propuesta de colaboración')

  // Estado por prospecto: phone, email, loading, sent, error
  const [est, setEst] = useState(() =>
    Object.fromEntries(prospectos.map(p => [p.id, {
      phone:   p.telefono ?? '',
      email:   p.email    ?? '',
      loading: false,
      sent:    false,
      error:   null,
    }]))
  )

  const updEst = (id, patch) => setEst(prev => ({ ...prev, [id]: { ...prev[id], ...patch } }))

  const handleCanalChange = (c) => {
    setCanal(c)
    setMensaje(PLANTILLAS[c])
  }

  const handleEnviar = async (p) => {
    const e   = est[p.id]
    const msg = personalizarMensaje(mensaje, p)

    if (canal === 'whatsapp') {
      if (!e.phone.trim()) { updEst(p.id, { error: 'Ingresa el número de WhatsApp (ej. 8112345678)' }); return }
      updEst(p.id, { loading: true, error: null })
      try {
        await sendWhatsApp(e.phone, msg, empresaId)
        if (p.id && empresaId) {
          await saveOutreachLog(empresaId, p.id, 'whatsapp', msg, 'enviado', { phone: e.phone })
          await updateProspecto(p.id, { estado: 'contactado' })
        }
        updEst(p.id, { loading: false, sent: true })
        toast.success(`Enviado a ${p.nombre}`)
        onOutreachSent?.()
      } catch (err) {
        updEst(p.id, { loading: false, error: err.message })
      }

    } else if (canal === 'linkedin') {
      abrirLinkedIn(p.linkedin_url ?? '')
      if (p.id && empresaId) {
        await saveOutreachLog(empresaId, p.id, 'linkedin', msg, 'enviado')
        await updateProspecto(p.id, { estado: 'contactado' })
      }
      updEst(p.id, { sent: true })
      onOutreachSent?.()

    } else if (canal === 'email') {
      if (!e.email.trim()) { updEst(p.id, { error: 'Ingresa el email del prospecto' }); return }
      abrirEmail(e.email, asunto, msg)
      if (p.id && empresaId) {
        await saveOutreachLog(empresaId, p.id, 'email', msg, 'enviado', { email: e.email, asunto })
        await updateProspecto(p.id, { estado: 'contactado' })
      }
      updEst(p.id, { sent: true })
      onOutreachSent?.()
    }
  }

  const handleEnviarTodos = async () => {
    for (const p of prospectos) {
      if (!est[p.id].sent && !est[p.id].loading) await handleEnviar(p)
    }
  }

  const preview = prospectos[0] ? personalizarMensaje(mensaje, prospectos[0]) : mensaje

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 8 }}
        animate={{ scale: 1,    y: 0  }}
        exit={{ scale: 0.96, y: 8 }}
        transition={{ duration: 0.18 }}
        onClick={e => e.stopPropagation()}
        className="bg-bg-secondary border border-border rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div>
            <h3 className="text-sm font-bold text-text-primary">Enviar mensaje</h3>
            <p className="text-xs text-text-muted mt-0.5">{prospectos.length} prospecto{prospectos.length > 1 ? 's' : ''} seleccionado{prospectos.length > 1 ? 's' : ''}</p>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary p-1">
            <X size={16} />
          </button>
        </div>

        {/* Canal tabs */}
        <div className="flex gap-2 px-5 pt-4 shrink-0">
          {CANALES.map(({ id, label, Icon, color }) => (
            <button
              key={id}
              onClick={() => handleCanalChange(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                canal === id ? 'text-white shadow-sm' : 'bg-bg-tertiary text-text-muted hover:text-text-primary'
              }`}
              style={canal === id ? { backgroundColor: color } : {}}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>

        {/* Scroll content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* WhatsApp — instrucción de configuración */}
          {canal === 'whatsapp' && (
            <div className="flex items-start gap-2 text-xs bg-[#25D366]/10 border border-[#25D366]/30 rounded-lg px-3 py-2.5">
              <Info size={13} className="text-[#25D366] shrink-0 mt-0.5" />
              <span className="text-text-primary">
                Asegúrate de tener WhatsApp configurado en{' '}
                <strong>Integraciones → WhatsApp</strong> antes de enviar.
                El número debe estar en formato <code className="text-accent">8112345678</code> (10 dígitos México).
              </span>
            </div>
          )}

          {/* LinkedIn — aviso */}
          {canal === 'linkedin' && (
            <div className="flex items-start gap-2 text-xs bg-info/10 border border-info/30 rounded-lg px-3 py-2.5">
              <Info size={13} className="text-info shrink-0 mt-0.5" />
              <span className="text-text-primary">
                Se abrirá el perfil de LinkedIn del prospecto. Haz clic en "Mensaje" y pega el texto copiado.
              </span>
            </div>
          )}

          {/* Asunto (email) */}
          {canal === 'email' && (
            <div>
              <label className="text-xs font-medium text-text-secondary block mb-1">Asunto del correo</label>
              <input className="input text-sm" value={asunto} onChange={e => setAsunto(e.target.value)} />
            </div>
          )}

          {/* Editor de mensaje */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-text-secondary">Mensaje</label>
              <div className="flex gap-1">
                {VARS.map(v => (
                  <button
                    key={v}
                    onClick={() => setMensaje(prev => prev + v)}
                    className="text-xs px-1.5 py-0.5 rounded bg-bg-tertiary text-text-muted hover:text-accent font-mono transition-colors"
                    title={`Insertar ${v}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              className="input resize-y text-sm min-h-[100px]"
              value={mensaje}
              onChange={e => setMensaje(e.target.value)}
            />
          </div>

          {/* Preview */}
          {prospectos[0] && (
            <div className="bg-bg-tertiary border border-border rounded-lg p-3">
              <p className="text-xs font-medium text-text-muted mb-1.5">Vista previa — {prospectos[0].nombre}</p>
              <p className="text-xs text-text-secondary whitespace-pre-wrap leading-relaxed">{preview}</p>
            </div>
          )}

          {/* Lista de prospectos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-text-secondary">Destinatarios</p>
              {prospectos.length > 1 && (
                <button onClick={handleEnviarTodos} className="btn-primary text-xs px-3 py-1 flex items-center gap-1.5">
                  <Send size={11} />
                  {canal === 'linkedin' ? 'Abrir todos' : 'Enviar a todos'}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {prospectos.map(p => {
                const e = est[p.id]
                return (
                  <div key={p.id} className="bg-bg-primary border border-border rounded-lg p-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-text-primary">{p.nombre}</p>
                        <p className="text-xs text-text-muted truncate">{p.cargo}{p.empresa ? ` · ${p.empresa}` : ''}</p>
                      </div>

                      {canal === 'whatsapp' && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Phone size={12} className="text-text-muted" />
                          <input
                            className="input text-xs py-1 w-36"
                            value={e.phone}
                            onChange={ev => updEst(p.id, { phone: ev.target.value, error: null })}
                            placeholder="8112345678"
                          />
                        </div>
                      )}

                      {canal === 'email' && (
                        <input
                          className="input text-xs py-1 w-44 shrink-0"
                          value={e.email}
                          onChange={ev => updEst(p.id, { email: ev.target.value, error: null })}
                          placeholder="correo@empresa.com"
                        />
                      )}

                      <button
                        onClick={() => handleEnviar(p)}
                        disabled={e.loading || e.sent}
                        className={`shrink-0 flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                          e.sent
                            ? 'bg-success/20 text-success cursor-default'
                            : 'btn-primary disabled:opacity-60'
                        }`}
                      >
                        {e.loading ? <Loader2 size={12} className="animate-spin" /> :
                         e.sent    ? <><CheckCircle size={12} /> {canal === 'linkedin' ? 'Abierto' : 'Enviado'}</> :
                         canal === 'linkedin' ? <><Briefcase size={11} /> Abrir perfil</> :
                         canal === 'email'    ? <><Mail size={11} /> Abrir correo</> :
                                               <><Send size={11} /> Enviar</>
                        }
                      </button>
                    </div>

                    {e.error && (
                      <p className="text-xs text-error mt-1.5 flex items-center gap-1">
                        <AlertCircle size={11} /> {e.error}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
