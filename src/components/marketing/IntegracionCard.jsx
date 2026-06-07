import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Settings, CirclePlay, Briefcase, Camera, Globe, Webhook, MessageCircle, Loader2 } from 'lucide-react'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'
import { useToast } from '../ui/Toast'
import { upsertIntegracion } from '../../lib/marketingStorage'

const PLATAFORMAS = {
  whatsapp: {
    nombre: 'WhatsApp',
    icon: MessageCircle,
    color: '#25D366',
    descripcion: 'Mensajes automáticos vía Green API',
    campos: [
      { key: 'api_key',      label: 'Instance ID',  tipo: 'text',     placeholder: 'Tu Instance ID de Green API' },
      { key: 'access_token', label: 'API Token',    tipo: 'password', placeholder: '••••••••' },
    ],
    instrucciones: {
      titulo: 'Cómo obtener las credenciales de Green API:',
      pasos: [
        'Regístrate en green-api.com',
        'Crea una nueva instancia de WhatsApp',
        'Vincula tu número de WhatsApp escaneando el QR',
        'Copia el Instance ID y API Token desde el panel',
      ],
    },
  },
  youtube: {
    nombre: 'YouTube',
    icon: CirclePlay,
    color: '#FF0000',
    campos: [
      { key: 'api_key',      label: 'Client ID',     tipo: 'text',     placeholder: 'Tu Google OAuth Client ID' },
      { key: 'api_secret',   label: 'Client Secret', tipo: 'password', placeholder: '••••••••' },
      { key: 'access_token', label: 'Access Token',  tipo: 'password', placeholder: '••••••••' },
    ],
  },
  linkedin: {
    nombre: 'LinkedIn',
    icon: Briefcase,
    color: '#0A66C2',
    campos: [
      { key: 'api_key',      label: 'Client ID',     tipo: 'text',     placeholder: 'Tu LinkedIn App Client ID' },
      { key: 'api_secret',   label: 'Client Secret', tipo: 'password', placeholder: '••••••••' },
      { key: 'access_token', label: 'Access Token',  tipo: 'password', placeholder: '••••••••' },
    ],
  },
  instagram: {
    nombre: 'Instagram',
    icon: Camera,
    color: '#E1306C',
    campos: [
      { key: 'api_key',      label: 'App ID',         tipo: 'text',     placeholder: 'Tu Meta App ID' },
      { key: 'api_secret',   label: 'App Secret',     tipo: 'password', placeholder: '••••••••' },
      { key: 'access_token', label: 'Access Token',   tipo: 'password', placeholder: '••••••••' },
    ],
  },
  facebook: {
    nombre: 'Facebook',
    icon: Globe,
    color: '#1877F2',
    campos: [
      { key: 'api_key',      label: 'App ID',         tipo: 'text',     placeholder: 'Tu Meta App ID' },
      { key: 'api_secret',   label: 'App Secret',     tipo: 'password', placeholder: '••••••••' },
      { key: 'access_token', label: 'Access Token',   tipo: 'password', placeholder: '••••••••' },
    ],
  },
  n8n: {
    nombre: 'n8n',
    icon: Webhook,
    color: '#EA4B71',
    campos: [
      { key: 'webhook_url', label: 'Webhook URL', tipo: 'url', placeholder: 'https://tu-n8n.com/webhook/...' },
    ],
  },
}

function maskValue(val) {
  if (!val) return ''
  if (val.length <= 8) return '•'.repeat(val.length)
  return val.slice(0, 4) + '•'.repeat(val.length - 8) + val.slice(-4)
}

export default function IntegracionCard({ plataforma, integracion, empresa_id, onActualizada }) {
  const toast = useToast()
  const config = PLATAFORMAS[plataforma]
  if (!config) return null

  const Icon = config.icon
  const conectada = Boolean(integracion?.activa)

  const [modalOpen, setModalOpen] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [form, setForm] = useState(() => {
    const inicial = {}
    config.campos.forEach(c => { inicial[c.key] = '' })
    return inicial
  })

  const abrirModal = () => {
    // Pre-llenar con valores enmascarados para indicar que ya existen
    const pre = {}
    config.campos.forEach(c => {
      const val = integracion?.[c.key]
      pre[c.key] = val ? maskValue(val) : ''
    })
    setForm(pre)
    setModalOpen(true)
  }

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const guardar = async () => {
    setGuardando(true)
    try {
      const datos = { empresa_id, plataforma, activa: true }
      config.campos.forEach(c => {
        // Si el valor parece enmascarado y no fue modificado, no lo sobreescribimos
        const val = form[c.key]?.trim()
        if (val && !val.match(/^[•]+$/)) {
          datos[c.key] = val
        } else if (integracion?.[c.key]) {
          datos[c.key] = integracion[c.key]
        }
      })

      const { error } = await upsertIntegracion(datos)
      if (error) throw error

      toast.success(`${config.nombre} configurado correctamente`)
      setModalOpen(false)
      onActualizada?.()
    } catch (e) {
      toast.error(e.message ?? 'Error al guardar la integración')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="card hover:border-accent/30 transition-colors"
      >
        {/* Header de la card */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${config.color}20`, border: `1px solid ${config.color}40` }}
            >
              <Icon size={20} style={{ color: config.color }} />
            </div>
            <div>
              <p className="text-text-primary font-semibold text-sm">{config.nombre}</p>
              <p className="text-text-muted text-xs mt-0.5">
                {plataforma === 'n8n' ? 'Automatización de publicaciones' : 'Red social'}
              </p>
            </div>
          </div>
          <Badge
            label={conectada ? 'Conectada' : 'Sin configurar'}
            variant={conectada ? 'success' : 'default'}
          />
        </div>

        {/* Indicador de campos configurados */}
        {conectada && (
          <div className="mb-4 space-y-1.5">
            {config.campos.map(campo => (
              <div key={campo.key} className="flex items-center gap-2 text-xs text-text-secondary min-w-0">
                <Check size={12} className="text-success shrink-0" />
                <span className="shrink-0">{campo.label}:</span>
                <span className="text-text-muted font-mono truncate">
                  {campo.tipo === 'url'
                    ? (integracion?.[campo.key] || '—')
                    : (maskValue(integracion?.[campo.key]) || '—')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Instrucciones para plataformas con guía */}
        {!conectada && config.instrucciones && (
          <div className="mb-4 p-3 rounded-md bg-info/10 border border-info/20 text-xs text-text-secondary space-y-1.5">
            <p className="font-medium text-info">{config.instrucciones.titulo}</p>
            <ol className="list-decimal list-inside space-y-1">
              {config.instrucciones.pasos.map((p, i) => <li key={i}>{p}</li>)}
            </ol>
          </div>
        )}
        {plataforma === 'n8n' && !conectada && (
          <div className="mb-4 p-3 rounded-md bg-info/10 border border-info/20 text-xs text-text-secondary space-y-1.5">
            <p className="font-medium text-info">Como conectar n8n:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Crea un workflow en tu instancia de n8n</li>
              <li>Agrega un nodo "Webhook" como trigger</li>
              <li>Copia la URL del webhook y pegala abajo</li>
              <li>Conecta los nodos de YouTube, LinkedIn, Instagram y Facebook</li>
            </ol>
          </div>
        )}

        <button
          onClick={abrirModal}
          className="btn-secondary w-full text-sm flex items-center justify-center gap-2"
        >
          <Settings size={14} />
          {conectada ? 'Reconfigurar' : 'Configurar'}
        </button>
      </motion.div>

      {/* Modal de configuración */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Configurar ${config.nombre}`}
        size="sm"
      >
        <div className="space-y-4">
          {config.campos.map(campo => (
            <div key={campo.key}>
              <label className="label">{campo.label}</label>
              <input
                type={campo.tipo === 'password' ? 'password' : campo.tipo === 'url' ? 'url' : 'text'}
                value={form[campo.key]}
                onChange={e => handleChange(campo.key, e.target.value)}
                placeholder={campo.placeholder}
                className="input"
                autoComplete="off"
              />
              {campo.tipo === 'password' && (
                <p className="text-text-muted text-xs mt-1">
                  Los valores existentes estan enmascarados. Deja en blanco para mantener el actual.
                </p>
              )}
            </div>
          ))}

          {plataforma !== 'n8n' && (
            <div className="p-3 rounded-md bg-bg-tertiary border border-border text-xs text-text-muted">
              Los tokens se guardan cifrados en tu base de datos y nunca se muestran completos.
              Se usan exclusivamente para el envio automatico via n8n.
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={guardar}
              disabled={guardando}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {guardando ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              Guardar
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="btn-secondary flex-1"
            >
              Cancelar
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
