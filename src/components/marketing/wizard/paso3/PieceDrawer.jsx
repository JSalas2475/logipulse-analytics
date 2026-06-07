import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, RefreshCw, CheckCircle, Trash2, ExternalLink, Upload, Image as ImgIcon } from 'lucide-react'
import { PLATAFORMAS, PLAT_META, groq } from './constants'
import { subirArchivo } from '../../../../lib/marketingStorage'
import { useDrivePicker } from '../../../../lib/useDrivePicker'

export default function PieceDrawer({ pieza, tiposMap, tema, brief, empresaId, campanaId, onClose, onUpdate, onDelete }) {
  const cfg        = tiposMap?.[pieza.tipo] ?? { color: '#6B7280', label: pieza.tipo }
  const isLongform = pieza.tipo === 'longform'
  const esCarrusel = pieza.tipo === 'Carrusel'

  // Fecha/hora local del pieza
  const isoToDate = (iso) => iso ? new Date(iso).toISOString().slice(0, 10) : ''
  const isoToTime = (iso) => {
    if (!iso) return '11:00'
    const d = new Date(iso)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  const [plats, setPlats]       = useState(pieza.plataformas ?? [])
  const [fecha, setFecha]       = useState(isoToDate(pieza.fecha_publicacion))
  const [hora, setHora]         = useState(isoToTime(pieza.fecha_publicacion))
  const [caption, setCaption]   = useState(pieza.caption ?? '')
  const [genCap, setGenCap]     = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [progreso, setProgreso] = useState(0)
  const [vinculado, setVinculado] = useState(!!pieza.archivo_url)
  const [nombreArchivo, setNombreArchivo] = useState(pieza.archivo_nombre ?? '')
  const inputRef                = useRef()
  const openDrivePicker         = useDrivePicker()

  const togglePlat = (p) => {
    const next = plats.includes(p) ? plats.filter(x => x !== p) : [...plats, p]
    setPlats(next)
    onUpdate({ plataformas: next })
  }

  const saveFechaHora = (newFecha, newHora) => {
    if (!newFecha || !newHora) return
    const iso = new Date(`${newFecha}T${newHora}:00`).toISOString()
    onUpdate({ fecha_publicacion: iso })
  }

  const handleDrivePicker = () => {
    openDrivePicker(({ name, driveUrl }) => {
      setVinculado(true)
      setNombreArchivo(name)
      onUpdate({ archivo_url: driveUrl, archivo_nombre: name })
    })
  }

  const handleFile = async (f) => {
    if (!f) return
    setSubiendo(true)
    setProgreso(0)
    try {
      const { url, error } = await subirArchivo(empresaId, campanaId, pieza.id, f, setProgreso)
      if (!error && url) {
        setVinculado(true)
        setNombreArchivo(f.name)
        onUpdate({ archivo_url: url, archivo_nombre: f.name })
      }
    } catch {}
    finally { setSubiendo(false) }
  }

  const handleDrop = (e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]) }

  const regenCaption = async () => {
    setGenCap(true)
    try {
      const cap = await groq([
        { role: 'system', content: 'Copywriter B2B. Caption conciso para redes sociales, máximo 3 líneas, tono ejecutivo, sin hashtags genéricos.' },
        { role: 'user', content: `Tipo: ${pieza.tipo}\nPlataformas: ${plats.join(', ')}\nTema: ${tema}\nPuntos clave:\n${brief || 'Sin brief'}` },
      ], 200)
      setCaption(cap)
      onUpdate({ caption: cap })
    } catch {}
    finally { setGenCap(false) }
  }

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/50"
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.div
        key="drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="fixed right-0 top-0 h-full w-[380px] z-50 flex flex-col shadow-2xl"
        style={{ backgroundColor: '#141728', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold"
            style={{ color: cfg.color, backgroundColor: `${cfg.color}22` }}>
            {cfg.label}
          </span>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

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
                onChange={e => { setFecha(e.target.value); saveFechaHora(e.target.value, hora) }} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Hora</label>
              <input type="time" className="input text-sm w-full" value={hora}
                onChange={e => { setHora(e.target.value); saveFechaHora(fecha, e.target.value) }} />
            </div>
          </div>

          {/* Archivo */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Archivo</label>

            {vinculado ? (
              <div className="flex items-center gap-2 rounded-lg bg-green-500/10 border border-green-500/30 px-3 py-2.5">
                <CheckCircle size={14} className="text-green-500 shrink-0" />
                <span className="text-xs text-green-400 truncate flex-1">{nombreArchivo || 'Archivo vinculado'}</span>
                <button type="button" onClick={() => { setVinculado(false); setNombreArchivo(''); onUpdate({ archivo_url: null, archivo_nombre: null }) }}
                  className="text-text-muted hover:text-red-400 shrink-0"><X size={12} /></button>
              </div>
            ) : subiendo ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin shrink-0" />
                  Subiendo… {progreso}%
                </div>
                <div className="w-full bg-bg-tertiary rounded-full h-1">
                  <div className="bg-accent h-1 rounded-full transition-all" style={{ width: `${progreso}%` }} />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Drive (videos) */}
                {!esCarrusel && (
                  <button type="button" onClick={handleDrivePicker}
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
                      <p className="text-xs text-text-secondary font-medium">Subir video desde Google Drive</p>
                      <p className="text-[10px] text-text-muted opacity-60">Sin límite de tamaño</p>
                    </div>
                  </button>
                )}

                {/* Imagen local */}
                <div onDrop={handleDrop} onDragOver={e => e.preventDefault()}
                  onClick={() => inputRef.current?.click()}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border-2 border-dashed border-border hover:border-accent/50 cursor-pointer transition-colors">
                  <input ref={inputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => handleFile(e.target.files?.[0])} />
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

          {/* Caption */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Caption</label>
              <button type="button" onClick={regenCaption} disabled={genCap}
                className="flex items-center gap-1 text-xs text-accent hover:opacity-80 disabled:opacity-40 transition-opacity">
                {genCap ? <span className="w-3 h-3 border border-accent/30 border-t-accent rounded-full animate-spin" /> : <RefreshCw size={10} />}
                Generar con IA
              </button>
            </div>
            {genCap && !caption
              ? <div className="h-16 rounded-lg bg-bg-tertiary animate-pulse" />
              : <textarea rows={3} className="input resize-none text-sm w-full" placeholder="Caption para esta pieza…"
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  onBlur={e => onUpdate({ caption: e.target.value })} />
            }
          </div>
        </div>

        {/* Footer — eliminar (no longform) */}
        {!isLongform && (
          <div className="px-5 py-4 border-t border-border shrink-0">
            <button type="button" onClick={onDelete}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 border border-red-500/20 hover:border-red-500/40 transition-colors">
              <Trash2 size={14} /> Eliminar pieza
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
