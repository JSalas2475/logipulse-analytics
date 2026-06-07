import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { X, RefreshCw, Image as ImgIcon, CheckCircle, ExternalLink } from 'lucide-react'
import { PLATAFORMAS, PLAT_META, toDateKey } from './constants'
import { useDrivePicker } from '../../../../lib/useDrivePicker'
import { generateCaption } from '../../../../lib/generateCaption'
import TipoDropdown from './TipoDropdown'

export default function AddPieceModal({ date, minDate, maxDate, brief, tema, tipos, onAddTipo, onConfirm, onCancel }) {
  const [tipo, setTipo]       = useState('')
  const [plats, setPlats]     = useState([])
  const [fecha, setFecha]     = useState(date ? toDateKey(date) : '')
  const [hora, setHora]       = useState('11:00')
  const [caption, setCaption] = useState('')
  const [genCap, setGenCap]   = useState(false)

  // Archivo: puede ser un File local o { driveUrl, name } de Drive
  const [archivoLocal, setArchivoLocal]   = useState(null)   // File
  const [driveRef, setDriveRef]           = useState(null)   // { name, driveUrl }
  const inputRef                          = useRef()
  const openDrivePicker                   = useDrivePicker()

  const esCarrusel = tipo === 'Carrusel'
  const esVideo    = !esCarrusel
  const archivoNombre = driveRef?.name ?? archivoLocal?.name ?? null

  const togglePlat = (p) => setPlats(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])

  const generarCaption = async () => {
    if (!tipo) return
    setGenCap(true)
    try {
      const cap = await generateCaption({ archivoLocal, driveRef, tipo, plats, tema, brief })
      if (cap) setCaption(cap)
    } catch (err) {
      console.error('generateCaption error:', err)
    } finally {
      setGenCap(false)
    }
  }

  const handleDrive = () => {
    openDrivePicker(({ name, driveUrl }) => {
      setDriveRef({ name, driveUrl })
      setArchivoLocal(null)
    })
  }

  const handleLocalFile = (f) => {
    if (!f) return
    setArchivoLocal(f)
    setDriveRef(null)
  }

  const clearArchivo = () => { setArchivoLocal(null); setDriveRef(null) }

  const fechaISO = fecha && hora ? new Date(`${fecha}T${hora}:00`).toISOString() : null
  const valido   = tipo && plats.length > 0 && fechaISO

  const handleConfirm = () => {
    if (!valido) return
    onConfirm({
      tipo,
      plataformas:       plats,
      fecha_publicacion: fechaISO,
      caption,
      archivoLocal,                    // File | null  — el orquestador lo sube tras guardar
      driveUrl:          driveRef?.driveUrl ?? null,
      archivo_nombre:    archivoNombre,
    })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
        className="rounded-2xl border border-border w-full max-w-md p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: '#141728' }}>

        <div className="flex items-center justify-between">
          <h4 className="text-base font-semibold text-text-primary">Agregar publicación</h4>
          <button onClick={onCancel} className="text-text-muted hover:text-text-primary"><X size={18} /></button>
        </div>

        {/* Tipo */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Tipo de contenido</label>
          <TipoDropdown tipos={tipos} value={tipo} onChange={setTipo} onAddTipo={onAddTipo} />
        </div>

        {/* Plataformas */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Plataformas</label>
          <div className="flex gap-2 flex-wrap">
            {PLATAFORMAS.map(p => {
              const { label, Icon } = PLAT_META[p]
              return (
                <button key={p} type="button" onClick={() => togglePlat(p)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                    ${plats.includes(p) ? 'border-accent bg-accent/15 text-accent' : 'border-border text-text-muted hover:border-accent/40'}`}>
                  <Icon size={11} /> {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Fecha y hora */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Fecha</label>
            <input type="date" className="input text-sm w-full" value={fecha}
              min={minDate ? toDateKey(minDate) : undefined}
              max={maxDate ? toDateKey(maxDate) : undefined}
              onChange={e => setFecha(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Hora</label>
            <input type="time" className="input text-sm w-full" value={hora} onChange={e => setHora(e.target.value)} />
          </div>
        </div>

        {/* Archivo */}
        {tipo && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Archivo</label>

            {archivoNombre ? (
              <div className="flex items-center gap-2 rounded-lg bg-green-500/10 border border-green-500/30 px-3 py-2.5">
                <CheckCircle size={13} className="text-green-500 shrink-0" />
                <span className="text-xs text-green-400 truncate flex-1">{archivoNombre}</span>
                <button type="button" onClick={clearArchivo} className="text-text-muted hover:text-red-400 shrink-0">
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Drive — para videos */}
                {esVideo && (
                  <button type="button" onClick={handleDrive}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border border-[#4285F4]/30 bg-[#4285F4]/5 hover:bg-[#4285F4]/10 transition-colors">
                    <svg viewBox="0 0 87.3 78" className="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg">
                      <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/>
                      <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/>
                      <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/>
                      <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/>
                      <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/>
                      <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 27h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/>
                    </svg>
                    <div className="text-left">
                      <p className="text-xs text-text-secondary font-medium">Video desde Google Drive</p>
                      <p className="text-[10px] text-text-muted opacity-60">Sin límite de tamaño</p>
                    </div>
                  </button>
                )}

                {/* Imagen local */}
                <div onClick={() => inputRef.current?.click()}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border-2 border-dashed border-border hover:border-accent/50 cursor-pointer transition-colors">
                  <input ref={inputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => handleLocalFile(e.target.files?.[0])} />
                  <ImgIcon size={15} className="text-text-muted shrink-0" />
                  <div className="text-left">
                    <p className="text-xs text-text-secondary">Subir imagen desde equipo</p>
                    <p className="text-[10px] text-text-muted opacity-60">JPG · PNG · WebP</p>
                  </div>
                </div>

                {/* Canva para carrusel */}
                {esCarrusel && (
                  <a href="https://www.canva.com/design/new/" target="_blank" rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-border text-xs text-text-secondary hover:text-text-primary hover:border-accent/40 transition-colors">
                    <ExternalLink size={11} /> Diseñar en Canva
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {/* Caption */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Caption</label>
            <button type="button" onClick={generarCaption} disabled={genCap || !tipo}
              className="flex items-center gap-1 text-xs text-accent hover:opacity-80 disabled:opacity-40">
              {genCap ? <span className="w-3 h-3 border border-accent/30 border-t-accent rounded-full animate-spin" /> : <RefreshCw size={10} />}
              Auto-generar
            </button>
          </div>
          <textarea rows={3} className="input resize-none text-sm w-full" placeholder="Caption para esta pieza…"
            value={caption} onChange={e => setCaption(e.target.value)} />
        </div>

        <div className="flex gap-3 pt-1">
          <button onClick={onCancel} className="btn-secondary flex-1">Cancelar</button>
          <button onClick={handleConfirm} disabled={!valido} className="btn-primary flex-1 disabled:opacity-50">
            Agregar publicación
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
