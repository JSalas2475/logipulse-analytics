import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronLeft, Edit2, Check, X, Send, Loader2,
  FileText, Upload, ChevronDown, ChevronUp
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import DropZoneTipo from '../../components/marketing/DropZoneTipo'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import {
  getCampanaById, getPiezasByCampana, updatePieza, updateCampana,
  getIntegracionByPlataforma, subirArchivo, ensureBucket
} from '../../lib/marketingStorage'
import { claude, HAIKU } from '../../lib/claude'

const TIPO_GRUPOS = [
  { tipo: 'longform',     label: 'Longform',    plataformas: ['youtube'] },
  { tipo: 'LQDedu',      label: 'LQDedu',       plataformas: ['youtube', 'instagram', 'linkedin'] },
  { tipo: 'LQDhist',     label: 'LQDhist',      plataformas: ['youtube', 'instagram', 'linkedin'] },
  { tipo: 'LQDlive',     label: 'LQDlive',      plataformas: ['youtube', 'instagram'] },
  { tipo: 'LQDseries',   label: 'LQDseries',    plataformas: ['instagram'] },
  { tipo: 'LQDfail',     label: 'LQDfail',      plataformas: ['youtube'] },
  { tipo: 'LQDtierlist', label: 'LQDtierlist',  plataformas: ['instagram'] },
  { tipo: 'LQDnews',     label: 'LQDnews',      plataformas: ['youtube', 'instagram', 'linkedin'] },
  { tipo: 'Carrusel',    label: 'Carrusel',      plataformas: ['linkedin', 'instagram'] },
  { tipo: 'PostSPLF',    label: 'PostSPLF',      plataformas: ['instagram'] },
]

async function generarCaption(campana, pieza) {
  const tipoDescript = {
    longform:    'Video principal largo (15-30 min)',
    LQDedu:      'Clip educativo corto (30-90s)',
    LQDhist:     'Clip tipo historia o narrativa',
    LQDlive:     'Clip estilo transmision en vivo',
    LQDseries:   'Clip de serie con episodios',
    LQDfail:     'Clip de falla como leccion',
    LQDtierlist: 'Clip formato ranking / tier list',
    LQDnews:     'Clip de noticias del sector',
    Carrusel:    'Post carrusel de imagenes',
    PostSPLF:    'Post de lanzamiento del Longform',
  }

  const prompt = `Eres un copywriter experto en redes sociales para empresas B2B latinoamericanas.

Campana: ${campana.nombre}
Tema principal: ${campana.tema_principal ?? 'No especificado'}
Tipo de contenido: ${pieza.tipo} — ${tipoDescript[pieza.tipo] ?? ''}
Plataformas destino: ${pieza.plataformas?.join(', ') ?? 'instagram'}
Longform de la semana: "${campana.nombre}"

Genera un caption para este ${pieza.tipo} que:
1. Sea relevante al tema de la semana
2. Cree curiosidad hacia el Longform del jueves
3. Tenga llamada a la accion apropiada para ${pieza.plataformas?.[0] ?? 'instagram'}
4. Incluya 3-5 hashtags relevantes al final
5. Maximo 2200 caracteres para Instagram, 700 para LinkedIn

Responde SOLO con el caption, sin explicaciones.`

  return claude(
    [{ role: 'user', content: prompt }],
    { model: HAIKU, max_tokens: 800 },
  )
}

function SeccionGuion({ guion, nombre }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState(guion ?? '')
  const [expandido, setExpandido] = useState(true)

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-accent" />
          <h3 className="text-text-primary font-semibold text-sm">Guion — {nombre}</h3>
        </div>
        <div className="flex items-center gap-2">
          {!editando ? (
            <button
              onClick={() => setEditando(true)}
              className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
            >
              <Edit2 size={12} />
              Editar
            </button>
          ) : (
            <button
              onClick={() => setEditando(false)}
              className="flex items-center gap-1.5 text-xs text-success hover:text-success/80 transition-colors"
            >
              <Check size={12} />
              Listo
            </button>
          )}
          <button
            onClick={() => setExpandido(p => !p)}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            {expandido ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {expandido && (
        editando ? (
          <textarea
            value={texto}
            onChange={e => setTexto(e.target.value)}
            rows={20}
            className="input resize-none font-mono text-xs leading-relaxed"
          />
        ) : (
          <div className="max-h-[480px] overflow-y-auto">
            <pre className="text-text-secondary text-xs font-sans whitespace-pre-wrap leading-relaxed">
              {texto || 'Sin guion generado'}
            </pre>
          </div>
        )
      )}
    </div>
  )
}

export default function DetalleCampana() {
  const { id } = useParams()
  const { session } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [campana, setCampana] = useState(null)
  const [piezas, setPiezas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [enviandoTodo, setEnviandoTodo] = useState(false)

  // Estado de carga/generación por pieza
  const [generandoCaption, setGenerandoCaption] = useState({})
  const [subiendo, setSubiendo] = useState({})

  const empresa_id = session?.empresa_id

  useEffect(() => {
    Promise.all([getCampanaById(id), getPiezasByCampana(id)])
      .then(([c, p]) => { setCampana(c); setPiezas(p) })
      .finally(() => setCargando(false))
  }, [id])

  const actualizarPieza = useCallback((piezaId, cambios) => {
    setPiezas(prev => prev.map(p => p.id === piezaId ? { ...p, ...cambios } : p))
  }, [])

  const handleArchivoSel = async (piezaId, file) => {
    if (!file) {
      actualizarPieza(piezaId, { archivo_url: null, archivo_nombre: null, archivo_tipo: null })
      return
    }

    setSubiendo(prev => ({ ...prev, [piezaId]: true }))
    try {
      await ensureBucket()
      const { url, error } = await subirArchivo(empresa_id, id, piezaId, file)
      if (error) throw error

      const tipo = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'imagen' : 'pdf'
      await updatePieza(piezaId, { archivo_url: url, archivo_nombre: file.name, archivo_tipo: tipo })
      actualizarPieza(piezaId, { archivo_url: url, archivo_nombre: file.name, archivo_tipo: tipo })

      // Generar caption automáticamente
      const pieza = piezas.find(p => p.id === piezaId)
      if (pieza && campana) {
        setGenerandoCaption(prev => ({ ...prev, [piezaId]: true }))
        const caption = await generarCaption(campana, pieza).catch(() => '')
        if (caption) {
          await updatePieza(piezaId, { caption })
          actualizarPieza(piezaId, { caption })
        }
        setGenerandoCaption(prev => ({ ...prev, [piezaId]: false }))
      }

      toast.success('Archivo subido correctamente')
    } catch (e) {
      toast.error(e.message ?? 'Error al subir el archivo')
    } finally {
      setSubiendo(prev => ({ ...prev, [piezaId]: false }))
    }
  }

  const handleRegenerarCaption = async (piezaId) => {
    const pieza = piezas.find(p => p.id === piezaId)
    if (!pieza || !campana) return

    setGenerandoCaption(prev => ({ ...prev, [piezaId]: true }))
    try {
      const caption = await generarCaption(campana, pieza)
      await updatePieza(piezaId, { caption })
      actualizarPieza(piezaId, { caption })
    } catch (e) {
      toast.error('Error al generar caption')
    } finally {
      setGenerandoCaption(prev => ({ ...prev, [piezaId]: false }))
    }
  }

  const handleCaptionEdit = async (piezaId, caption) => {
    actualizarPieza(piezaId, { caption })
    await updatePieza(piezaId, { caption })
  }

  const handleEstadoChange = async (piezaId, estado) => {
    actualizarPieza(piezaId, { estado })
    await updatePieza(piezaId, { estado })
  }

  const enviarAN8N = async (pieza) => {
    const intN8n = await getIntegracionByPlataforma(empresa_id, 'n8n').catch(() => null)
    if (!intN8n?.webhook_url) {
      toast.error('Configura el webhook de n8n en Integraciones primero')
      return
    }

    const credenciales = {}
    for (const plat of (pieza.plataformas ?? [])) {
      const int = await getIntegracionByPlataforma(empresa_id, plat).catch(() => null)
      if (int?.access_token) credenciales[plat] = { access_token: int.access_token }
    }

    try {
      const res = await fetch(intN8n.webhook_url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          pieza_id:          pieza.id,
          campana_id:        pieza.campana_id,
          empresa_id:        pieza.empresa_id,
          tipo:              pieza.tipo,
          titulo:            pieza.titulo,
          caption:           pieza.caption,
          archivo_url:       pieza.archivo_url,
          plataformas:       pieza.plataformas,
          fecha_publicacion: pieza.fecha_publicacion,
          credenciales,
        }),
      })
      const resp = await res.json().catch(() => ({}))
      const execId = resp.executionId ?? resp.id ?? 'ok'
      await updatePieza(pieza.id, { estado: 'publicado', n8n_execution_id: String(execId) })
      actualizarPieza(pieza.id, { estado: 'publicado', n8n_execution_id: String(execId) })
      toast.success(`Enviado a n8n correctamente`)
    } catch (e) {
      toast.error('Error al enviar a n8n: ' + (e.message ?? ''))
    }
  }

  const enviarTodoN8N = async () => {
    const listas = piezas.filter(p => p.estado === 'listo')
    if (!listas.length) {
      toast.info('No hay piezas en estado "Listo" para enviar')
      return
    }
    setEnviandoTodo(true)
    for (const p of listas) {
      await enviarAN8N(p)
    }
    setEnviandoTodo(false)
    toast.success(`${listas.length} pieza(s) enviadas a n8n`)
  }

  if (cargando) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[200px]">
        <Loader2 size={24} className="animate-spin text-accent" />
      </div>
    )
  }

  if (!campana) {
    return (
      <div className="p-6">
        <p className="text-text-muted">Campana no encontrada.</p>
      </div>
    )
  }

  // Agrupar piezas por tipo
  const piezasPorTipo = (tipo) => piezas.filter(p => p.tipo === tipo)
  const piezasListas = piezas.filter(p => p.estado === 'listo').length

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <button
            onClick={() => navigate('/mkt/contenido')}
            className="flex items-center gap-1.5 text-text-muted hover:text-text-primary transition-colors text-sm mb-3"
          >
            <ChevronLeft size={15} />
            Campanas
          </button>
          <h1 className="text-2xl font-bold text-text-primary mb-1">{campana.nombre}</h1>
          <div className="flex items-center gap-3 text-sm text-text-muted">
            <span>
              Semana: {new Date(campana.semana_inicio + 'T00:00:00').toLocaleDateString('es-MX', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </span>
            <Badge
              label={{ borrador: 'Borrador', en_produccion: 'En produccion', publicando: 'Publicando', completada: 'Completada' }[campana.estado] ?? campana.estado}
              variant={{ borrador: 'default', en_produccion: 'info', publicando: 'warning', completada: 'success' }[campana.estado] ?? 'default'}
            />
          </div>
        </div>

        {piezasListas > 0 && (
          <button
            onClick={enviarTodoN8N}
            disabled={enviandoTodo}
            className="btn-primary flex items-center gap-2"
          >
            {enviandoTodo
              ? <Loader2 size={15} className="animate-spin" />
              : <Send size={15} />
            }
            Enviar todo a n8n ({piezasListas})
          </button>
        )}
      </div>

      {/* Layout de dos columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Columna izquierda — Guion */}
        <div className="space-y-4">
          <SeccionGuion guion={campana.guion_longform} nombre={campana.nombre} />
        </div>

        {/* Columna derecha — Upload de archivos */}
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Upload size={16} className="text-accent" />
              <h3 className="text-text-primary font-semibold text-sm">
                Archivos y captions
                <span className="text-text-muted font-normal ml-2">
                  ({piezas.length} piezas)
                </span>
              </h3>
            </div>

            {/* Longform primero */}
            {piezasPorTipo('longform').length > 0 && (
              <div className="mb-6">
                <p className="text-text-secondary text-xs font-semibold uppercase tracking-wider mb-3">
                  Longform principal
                </p>
                <div className="space-y-3">
                  {piezasPorTipo('longform').map(pieza => (
                    <DropZoneTipo
                      key={pieza.id}
                      tipo="longform"
                      pieza={pieza}
                      onArchivoSel={(file) => handleArchivoSel(pieza.id, file)}
                      onCaptionEdit={(cap) => handleCaptionEdit(pieza.id, cap)}
                      onRegenerarCaption={() => handleRegenerarCaption(pieza.id)}
                      onEstadoChange={(est) => handleEstadoChange(pieza.id, est)}
                      generandoCaption={!!generandoCaption[pieza.id]}
                      subiendo={!!subiendo[pieza.id]}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Clips derivados */}
            <p className="text-text-secondary text-xs font-semibold uppercase tracking-wider mb-3">
              Clips derivados
            </p>
            <div className="space-y-3">
              {TIPO_GRUPOS.filter(g => g.tipo !== 'longform').map(grupo => {
                const items = piezasPorTipo(grupo.tipo)
                if (!items.length) return null
                return (
                  <div key={grupo.tipo}>
                    <p className="text-text-muted text-xs mb-2">
                      {grupo.label} <span className="text-text-disabled">· {items.length} pieza(s)</span>
                    </p>
                    <div className="space-y-2">
                      {items.map(pieza => (
                        <DropZoneTipo
                          key={pieza.id}
                          tipo={pieza.tipo}
                          pieza={pieza}
                          onArchivoSel={(file) => handleArchivoSel(pieza.id, file)}
                          onCaptionEdit={(cap) => handleCaptionEdit(pieza.id, cap)}
                          onRegenerarCaption={() => handleRegenerarCaption(pieza.id)}
                          onEstadoChange={(est) => handleEstadoChange(pieza.id, est)}
                          generandoCaption={!!generandoCaption[pieza.id]}
                          subiendo={!!subiendo[pieza.id]}
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
