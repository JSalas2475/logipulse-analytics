import { useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud, X, Film, Image, RefreshCw, Loader2 } from 'lucide-react'
import { TIPO_CONFIG } from './PiezaCard'

const MIME_ACEPTADOS = [
  'video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm',
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf',
]

function tipoArchivo(file) {
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('image/')) return 'imagen'
  return 'pdf'
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

/**
 * Props:
 *   tipo          — string tipo de contenido (LQDedu, Carrusel, etc.)
 *   pieza         — objeto pieza de contenido con caption, archivo_url, etc.
 *   onArchivoSel  — función(file) al seleccionar archivo
 *   onCaptionEdit — función(texto) al editar caption
 *   onRegenerarCaption — función() para regenerar caption con AI
 *   onEstadoChange — función(estado) al cambiar estado
 *   generandoCaption — boolean
 *   subiendo      — boolean
 */
export default function DropZoneTipo({
  tipo,
  pieza,
  onArchivoSel,
  onCaptionEdit,
  onRegenerarCaption,
  onEstadoChange,
  generandoCaption = false,
  subiendo = false,
}) {
  const [dragging, setDragging] = useState(false)
  const [errorArchivo, setErrorArchivo] = useState('')
  const [localPreview, setLocalPreview] = useState(null)
  const inputRef = useRef(null)
  const cfg = TIPO_CONFIG[tipo] ?? TIPO_CONFIG.LQDedu

  const validar = (file) => {
    if (!MIME_ACEPTADOS.includes(file.type)) {
      return 'Formato no soportado. Se aceptan MP4, MOV, JPG, PNG, PDF.'
    }
    return null
  }

  const procesarArchivo = useCallback((file) => {
    if (!file) return
    const err = validar(file)
    if (err) { setErrorArchivo(err); return }
    setErrorArchivo('')

    // Preview local
    if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
      setLocalPreview({ url: URL.createObjectURL(file), tipo: tipoArchivo(file), nombre: file.name, size: file.size })
    } else {
      setLocalPreview({ url: null, tipo: 'pdf', nombre: file.name, size: file.size })
    }

    onArchivoSel?.(file)
  }, [onArchivoSel])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    procesarArchivo(e.dataTransfer.files?.[0])
  }

  const handleInputChange = (e) => {
    procesarArchivo(e.target.files?.[0])
    e.target.value = ''
  }

  const limpiar = (e) => {
    e.stopPropagation()
    setLocalPreview(null)
    setErrorArchivo('')
    onArchivoSel?.(null)
  }

  const archivoActual = localPreview ?? (pieza?.archivo_url ? {
    url: pieza.archivo_url,
    tipo: pieza.archivo_tipo ?? 'video',
    nombre: pieza.archivo_nombre ?? 'Archivo subido',
    size: null,
  } : null)

  return (
    <div className={`rounded-lg border p-4 transition-colors ${cfg.bg} ${cfg.border}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs font-bold px-2 py-0.5 rounded"
          style={{ color: cfg.color, backgroundColor: `${cfg.color}20` }}
        >
          {cfg.label}
        </span>
        {pieza?.estado && (
          <select
            value={pieza.estado}
            onChange={e => onEstadoChange?.(e.target.value)}
            className="text-xs bg-bg-primary border border-border rounded px-2 py-0.5 text-text-secondary focus:outline-none focus:border-accent"
          >
            <option value="pendiente">Pendiente</option>
            <option value="listo">Listo</option>
            <option value="publicado">Publicado</option>
            <option value="error">Error</option>
          </select>
        )}
      </div>

      {/* Zona de drop */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !archivoActual && inputRef.current?.click()}
        className={`
          relative rounded-md border-2 border-dashed transition-all duration-200
          ${archivoActual ? 'border-transparent p-0' : 'p-5 cursor-pointer'}
          ${dragging ? 'border-accent bg-accent/10 scale-[1.01]' : 'border-border/60'}
          ${!archivoActual ? 'hover:border-accent hover:bg-accent/5' : ''}
        `}
      >
        {archivoActual ? (
          // Preview del archivo
          <div className="relative rounded-md overflow-hidden bg-bg-primary border border-border">
            {archivoActual.tipo === 'video' && archivoActual.url ? (
              <video
                src={archivoActual.url}
                className="w-full h-28 object-cover"
                muted
                preload="metadata"
              />
            ) : archivoActual.tipo === 'imagen' && archivoActual.url ? (
              <img
                src={archivoActual.url}
                alt="Preview"
                className="w-full h-28 object-cover"
              />
            ) : (
              <div className="h-28 flex items-center justify-center gap-3 text-text-muted">
                <Film size={24} className="text-text-disabled" />
                <div>
                  <p className="text-sm text-text-secondary font-medium">{archivoActual.nombre}</p>
                  {archivoActual.size && (
                    <p className="text-xs text-text-muted">{formatBytes(archivoActual.size)}</p>
                  )}
                </div>
              </div>
            )}

            {/* Overlay con botones */}
            <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                onClick={() => inputRef.current?.click()}
                className="px-3 py-1.5 bg-white/20 backdrop-blur-sm text-white text-xs rounded-md hover:bg-white/30 transition-colors flex items-center gap-1"
              >
                <UploadCloud size={12} />
                Reemplazar
              </button>
              <button
                onClick={limpiar}
                className="p-1.5 bg-error/80 text-white rounded-md hover:bg-error transition-colors"
              >
                <X size={12} />
              </button>
            </div>

            {/* Indicador de subida */}
            {subiendo && (
              <div className="absolute inset-0 bg-bg-primary/80 flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin text-accent" />
                <span className="text-text-primary text-sm">Subiendo...</span>
              </div>
            )}
          </div>
        ) : (
          // Zona vacía
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-bg-primary/50 flex items-center justify-center">
              <UploadCloud size={18} className="text-text-muted" />
            </div>
            <div>
              <p className="text-text-secondary text-xs font-medium">
                Arrastra o <span className="text-accent">selecciona</span>
              </p>
              <p className="text-text-disabled text-[10px] mt-0.5">MP4, MOV, JPG, PNG, PDF · max 10 GB</p>
            </div>
          </div>
        )}
      </div>

      {/* Error de archivo */}
      {errorArchivo && (
        <p className="text-error text-xs mt-2">{errorArchivo}</p>
      )}

      {/* Caption */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-medium text-text-secondary">Caption</label>
          {archivoActual && (
            <button
              onClick={onRegenerarCaption}
              disabled={generandoCaption || !archivoActual}
              className="flex items-center gap-1 text-[11px] text-accent hover:text-accent-hover transition-colors disabled:opacity-50"
            >
              {generandoCaption
                ? <Loader2 size={10} className="animate-spin" />
                : <RefreshCw size={10} />
              }
              {generandoCaption ? 'Generando...' : 'Regenerar'}
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {generandoCaption ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-20 rounded-md bg-bg-primary/50 border border-border flex items-center justify-center gap-2"
            >
              <Loader2 size={14} className="animate-spin text-accent" />
              <span className="text-text-muted text-xs">Generando caption con AI...</span>
            </motion.div>
          ) : (
            <motion.textarea
              key="textarea"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              value={pieza?.caption ?? ''}
              onChange={e => onCaptionEdit?.(e.target.value)}
              placeholder="El caption se generara automaticamente al subir el archivo..."
              rows={4}
              className="input resize-none text-xs"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Input oculto */}
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,.mov,image/jpeg,image/png,image/gif,image/webp,application/pdf"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  )
}
