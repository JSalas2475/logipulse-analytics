import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Video, CheckCircle, X, HardDriveUpload, Plus } from 'lucide-react'
import { savePiezas, deletePieza, subirArchivo } from '../../../lib/marketingStorage'
import { useDrivePicker } from '../../../lib/useDrivePicker'
import { groq, buildWeekDays, groupPiezasByDay } from './paso3/constants'
import { useTiposContenido } from './paso3/useTiposContenido'
import WeekTopBar    from './paso3/WeekTopBar'
import CalendarGrid  from './paso3/CalendarGrid'
import PieceDrawer   from './paso3/PieceDrawer'
import AddPieceModal from './paso3/AddPieceModal'

/* ── Banner del Longform (hasta que se vincule un video) ──── */
function LongformBanner({ pieza, tema, guionRaw, empresaId, campanaId, onDone }) {
  const [fase, setFase]           = useState(pieza?.archivo_url ? 'listo' : 'vacio')
  const [archivoNombre, setNombre] = useState(pieza?.archivo_nombre ?? '')
  const [brief, setBrief]         = useState('')
  const [caption, setCaption]     = useState(pieza?.caption ?? '')
  const [progreso, setProgreso]   = useState(0)
  const [error, setError]         = useState(null)
  const inputRef                  = useRef()
  const openDrivePicker           = useDrivePicker()

  const analizarVideo = async (nombre, url) => {
    setFase('analizando')
    try {
      const resumen = await groq([
        { role: 'system', content: 'Estratega B2B. Extrae 3-5 puntos clave del guion en lista numerada. Máx 80 palabras. Sin emojis.' },
        { role: 'user',   content: `Tema: ${tema}\nArchivo: ${nombre}\nGuion:\n${guionRaw?.slice(0, 800) ?? ''}` },
      ], 200)
      const cap = await groq([
        { role: 'system', content: 'Copywriter B2B. Caption YouTube, máx 2 líneas, tono ejecutivo, sin hashtags.' },
        { role: 'user',   content: `Tema: ${tema}\nPuntos clave:\n${resumen}` },
      ], 150)
      setBrief(resumen)
      setCaption(cap)
      onDone({ archivo_url: url, archivo_nombre: nombre, caption: cap, brief: resumen })
    } catch {
      onDone({ archivo_url: url, archivo_nombre: nombre })
    }
    setFase('listo')
  }

  const handleDrivePicker = () => {
    setError(null)
    openDrivePicker(async ({ name, driveUrl }) => {
      setNombre(name)
      await analizarVideo(name, driveUrl)
    })
  }

  const handleFile = async (f) => {
    if (!f || !f.type.startsWith('video/')) { setError('Solo se aceptan videos.'); return }
    setError(null)
    setNombre(f.name)
    setFase('subiendo')
    try {
      const { url, error: upErr } = await subirArchivo(empresaId, campanaId, pieza.id, f, setProgreso)
      if (upErr) { setError(`Error: ${upErr.message}`); setFase('vacio'); return }
      await analizarVideo(f.name, url)
    } catch (err) {
      setError(err.message ?? 'Error inesperado')
      setFase('vacio')
    }
  }

  const handleDrop = (e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]) }

  return (
    <div className="rounded-xl border border-warning/40 bg-warning/5 p-4 space-y-3 mb-4">
      <div className="flex items-center gap-2">
        <Video size={15} className="text-warning" />
        <span className="text-sm font-semibold text-text-primary">Video Longform</span>
        <span className="text-xs text-text-muted ml-auto">Base de toda la semana</span>
        {fase === 'listo' && <CheckCircle size={14} className="text-green-500" />}
      </div>

      {fase === 'vacio' && (
        <div className="flex gap-2">
          <button type="button" onClick={handleDrivePicker}
            className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-lg border border-[#4285F4]/30 bg-[#4285F4]/5 hover:bg-[#4285F4]/10 transition-colors">
            <svg viewBox="0 0 87.3 78" className="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg">
              <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/>
              <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/>
              <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/>
              <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/>
              <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/>
              <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 27h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/>
            </svg>
            <div className="text-left">
              <p className="text-xs text-text-secondary font-medium">Google Drive</p>
              <p className="text-[10px] text-text-muted opacity-60">Sin límite de tamaño</p>
            </div>
          </button>
          <div onDrop={handleDrop} onDragOver={e => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 border-dashed border-border hover:border-accent/50 cursor-pointer transition-colors">
            <input ref={inputRef} type="file" accept="video/*" className="hidden" onChange={e => handleFile(e.target.files?.[0])} />
            <HardDriveUpload size={15} className="text-text-muted shrink-0" />
            <p className="text-xs text-text-secondary">Desde equipo</p>
          </div>
        </div>
      )}

      {fase === 'subiendo' && (
        <div className="space-y-2 px-1">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            Subiendo… {progreso}%
          </div>
          <div className="w-full bg-bg-tertiary rounded-full h-1">
            <div className="bg-accent h-1 rounded-full transition-all" style={{ width: `${progreso}%` }} />
          </div>
        </div>
      )}

      {fase === 'analizando' && (
        <div className="flex items-center gap-2 text-xs text-accent px-1">
          <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          Analizando y generando captions…
        </div>
      )}

      {fase === 'listo' && (
        <div className="flex items-center gap-2 rounded-lg bg-green-500/10 border border-green-500/30 px-3 py-2">
          <CheckCircle size={13} className="text-green-500 shrink-0" />
          <span className="text-xs text-green-400 truncate flex-1">{archivoNombre || 'Video vinculado'}</span>
          <button type="button" onClick={() => { setFase('vacio'); setNombre('') }}
            className="text-text-muted hover:text-red-400"><X size={12} /></button>
        </div>
      )}

      {error && <p className="text-red-400 text-xs">{error}</p>}

      {brief && (
        <div className="rounded-lg bg-bg-primary/60 border border-border p-3">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-1">Puntos clave</p>
          <p className="text-xs text-text-secondary whitespace-pre-line leading-relaxed">{brief}</p>
        </div>
      )}

      {fase === 'listo' && (
        <div className="space-y-1">
          <label className="text-xs text-text-muted font-medium">Caption YouTube</label>
          <textarea rows={2} className="input resize-none text-xs w-full" value={caption}
            onChange={e => { setCaption(e.target.value); onDone({ caption: e.target.value }) }} />
        </div>
      )}
    </div>
  )
}

/* ── Componente principal ─────────────────────────────────── */
export default function Paso3Contenido({ campana, piezas, guionRaw, empresaId, empresaNombre, onNext, onBack, onPiezaChange }) {
  const [selectedPieza, setSelectedPieza] = useState(null)
  const [addingForDate, setAddingForDate] = useState(null)
  const [brief, setBrief]                 = useState('')
  const [localPiezas, setLocalPiezas]     = useState(piezas)

  const { tipos, tiposMap, addTipo } = useTiposContenido(empresaId, empresaNombre)

  const weekDays     = buildWeekDays(campana.semana_inicio)
  const piezasByDay  = groupPiezasByDay(localPiezas)
  const longform   = localPiezas.find(p => p.tipo === 'longform')
  const canAdvance = localPiezas.filter(p => p.tipo !== 'longform').length > 0

  const handleLongformDone = ({ archivo_url, archivo_nombre, caption, brief: b }) => {
    if (archivo_url && longform) {
      if (b) setBrief(b)
      onPiezaChange(longform.id, { archivo_url, archivo_nombre, caption })
      setLocalPiezas(prev => prev.map(p => p.id === longform.id ? { ...p, archivo_url, archivo_nombre, caption } : p))
    }
  }

  const handlePiezaUpdate = (cambios) => {
    if (!selectedPieza) return
    onPiezaChange(selectedPieza.id, cambios)
    setLocalPiezas(prev => prev.map(p => p.id === selectedPieza.id ? { ...p, ...cambios } : p))
    setSelectedPieza(prev => ({ ...prev, ...cambios }))
  }

  const handleDeletePieza = async () => {
    if (!selectedPieza) return
    await deletePieza(selectedPieza.id)
    setLocalPiezas(prev => prev.filter(p => p.id !== selectedPieza.id))
    setSelectedPieza(null)
  }

  const handleAddPieza = async ({ tipo, plataformas, fecha_publicacion, caption, archivoLocal, driveUrl, archivo_nombre }) => {
    setAddingForDate(null)
    const nueva = { tipo, plataformas, fecha_publicacion, caption, empresa_id: empresaId, campana_id: campana.id, estado: 'pendiente' }
    const { data } = await savePiezas([nueva])
    if (!data?.[0]) return

    let pieza = data[0]

    // Subir archivo si hay uno
    if (driveUrl) {
      await onPiezaChange(pieza.id, { archivo_url: driveUrl, archivo_nombre })
      pieza = { ...pieza, archivo_url: driveUrl, archivo_nombre }
    } else if (archivoLocal) {
      const { url } = await subirArchivo(empresaId, campana.id, pieza.id, archivoLocal)
      if (url) {
        await onPiezaChange(pieza.id, { archivo_url: url, archivo_nombre: archivoLocal.name })
        pieza = { ...pieza, archivo_url: url, archivo_nombre: archivoLocal.name }
      }
    }

    setLocalPiezas(prev => [...prev, pieza])
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.22 }}
    >
      <WeekTopBar
        weekDays={weekDays}
        onBack={onBack}
        onNext={onNext}
        canAdvance={canAdvance}
      />

      {/* Banner longform si aún no tiene video */}
      {longform && (
        <LongformBanner
          pieza={longform}
          tema={campana.tema_principal}
          guionRaw={guionRaw}
          empresaId={empresaId}
          campanaId={campana.id}
          onDone={handleLongformDone}
        />
      )}

      <CalendarGrid
        weekDays={weekDays}
        piezasByDay={piezasByDay}
        tiposMap={tiposMap}
        onChipClick={setSelectedPieza}
      />

      {/* Botón único para agregar publicación */}
      <button
        type="button"
        onClick={() => setAddingForDate(new Date())}
        className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-border hover:border-accent/60 text-text-muted hover:text-accent transition-colors text-sm font-medium"
      >
        <Plus size={16} /> Agregar publicación
      </button>

      {/* Drawer de edición */}
      <AnimatePresence>
        {selectedPieza && (
          <PieceDrawer
            key={selectedPieza.id}
            pieza={selectedPieza}
            tiposMap={tiposMap}
            tema={campana.tema_principal}
            brief={brief}
            empresaId={empresaId}
            campanaId={campana.id}
            onClose={() => setSelectedPieza(null)}
            onUpdate={handlePiezaUpdate}
            onDelete={handleDeletePieza}
          />
        )}
      </AnimatePresence>

      {/* Modal agregar pieza */}
      <AnimatePresence>
        {addingForDate && (
          <AddPieceModal
            date={addingForDate}
            minDate={weekDays[0]}
            maxDate={weekDays[weekDays.length - 1]}
            brief={brief}
            tema={campana.tema_principal}
            tipos={tipos}
            onAddTipo={addTipo}
            onConfirm={handleAddPieza}
            onCancel={() => setAddingForDate(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
