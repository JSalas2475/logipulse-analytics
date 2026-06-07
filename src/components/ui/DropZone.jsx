import { useCallback, useRef, useState } from 'react'
import { UploadCloud, X, ImageIcon } from 'lucide-react'

// Tipos MIME aceptados y tamaño máximo (2 MB)
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml']
const MAX_SIZE_BYTES = 2 * 1024 * 1024

/**
 * Zona de carga de archivos con drag & drop y preview.
 * Props:
 *   onFile    — función(File) llamada cuando se acepta un archivo válido
 *   preview   — URL actual para mostrar imagen ya cargada
 *   label     — texto descriptivo (opcional)
 *   disabled  — boolean
 */
export default function DropZone({ onFile, preview, label, disabled = false }) {
  const [dragging, setDragging] = useState(false)
  const [error, setError]       = useState('')
  const [localPreview, setLocalPreview] = useState(preview ?? null)
  const inputRef = useRef(null)

  const validate = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Solo se aceptan archivos PNG, JPG o SVG.'
    }
    if (file.size > MAX_SIZE_BYTES) {
      return 'El archivo supera el límite de 2 MB.'
    }
    return null
  }

  const handleFile = useCallback((file) => {
    if (!file) return
    const err = validate(file)
    if (err) { setError(err); return }
    setError('')
    const url = URL.createObjectURL(file)
    setLocalPreview(url)
    onFile?.(file)
  }, [onFile])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files?.[0]
    handleFile(file)
  }

  const handleInputChange = (e) => {
    handleFile(e.target.files?.[0])
    // Limpiar input para permitir seleccionar el mismo archivo
    e.target.value = ''
  }

  const clearPreview = () => {
    setLocalPreview(null)
    onFile?.(null)
  }

  return (
    <div className="space-y-2">
      {label && <p className="label">{label}</p>}

      {/* Zona de drop */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center gap-3
          border-2 border-dashed rounded-lg p-8 cursor-pointer
          transition-all duration-200
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-accent hover:bg-accent/5'}
          ${dragging ? 'border-accent bg-accent/10 scale-[1.01]' : 'border-border'}
        `}
      >
        {localPreview ? (
          <>
            {/* Preview de imagen */}
            <img
              src={localPreview}
              alt="Preview"
              className="max-h-24 max-w-full object-contain rounded"
            />
            {!disabled && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); clearPreview() }}
                className="absolute top-2 right-2 p-1 rounded-full bg-error/20 text-error hover:bg-error/40 transition-colors"
                aria-label="Eliminar imagen"
              >
                <X size={14} />
              </button>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-accent/10">
              <UploadCloud size={22} className="text-accent" />
            </div>
            <div className="text-center">
              <p className="text-text-primary text-sm font-medium">
                Arrastra aquí o <span className="text-accent underline underline-offset-2">selecciona</span>
              </p>
              <p className="text-text-muted text-xs mt-1">PNG, JPG, SVG · máx. 2 MB</p>
            </div>
          </>
        )}
      </div>

      {/* Mensaje de error */}
      {error && (
        <p className="text-error text-xs flex items-center gap-1">
          <ImageIcon size={12} /> {error}
        </p>
      )}

      {/* Input oculto */}
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.svg"
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />
    </div>
  )
}
