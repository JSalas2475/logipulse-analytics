import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import {
  getCampanas, saveCampana, updateCampana,
  getPiezasByCampana, savePiezas, updatePieza, deletePieza, deletePiezasByCampana,
  getIntegraciones,
} from '../../lib/marketingStorage'
import Paso1Tema     from '../../components/marketing/wizard/Paso1Tema'
import Paso2Guion    from '../../components/marketing/wizard/Paso2Guion'
import Paso3Contenido from '../../components/marketing/wizard/Paso3Contenido'
import Paso4Publicar from '../../components/marketing/wizard/Paso4Publicar'

const PASOS = ['Tema', 'Guion', 'Contenido', 'Publicar']

function Stepper({ paso }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {PASOS.map((label, i) => {
        const done    = i < paso
        const active  = i === paso
        const pending = i > paso
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors
                ${done    ? 'bg-accent border-accent text-white'             : ''}
                ${active  ? 'border-accent text-accent bg-bg-primary'       : ''}
                ${pending ? 'border-border text-text-muted bg-bg-secondary' : ''}
              `}>
                {done ? '✓' : i + 1}
              </div>
              <span className={`text-xs mt-1 font-medium transition-colors
                ${active  ? 'text-accent'      : ''}
                ${done    ? 'text-text-primary' : ''}
                ${pending ? 'text-text-muted'  : ''}
              `}>
                {label}
              </span>
            </div>
            {i < PASOS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-5 transition-colors ${done ? 'bg-accent' : 'bg-border'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

/* Determina en qué paso reanudar según el estado de la campaña en DB */
function resumeStep(campana, piezas) {
  if (!campana) return 0
  if (campana.estado === 'publicando') return 3
  if (campana.estado === 'en_produccion') return 2
  if (campana.guion_longform) return 1
  return 0
}

const getPasoKey  = (eid) => `lf_wizard_paso_${eid ?? 'global'}`
const getChatKey  = (eid) => `lf_chat_${eid ?? 'global'}`

export default function ContenidoWizard() {
  const { session } = useAuth()
  const navigate    = useNavigate()
  const toast       = useToast()
  const empresaId     = session?.empresa_id     ?? null
  const empresaNombre = session?.empresa_nombre ?? null

  const PASO_KEY = getPasoKey(empresaId)
  const CHAT_KEY = getChatKey(empresaId)

  const [loading, setLoading]         = useState(true)
  const [paso, setPasoState]          = useState(() => {
    try { return parseInt(localStorage.getItem(getPasoKey(session?.empresa_id ?? null)) || '0', 10) }
    catch { return 0 }
  })
  const [campana, setCampana]         = useState(null)
  const [piezas, setPiezas]           = useState([])
  const [integraciones, setIntegraciones] = useState([])
  const [guionData, setGuionData]     = useState(null) // { raw, titulo }
  const [activando, setActivando]     = useState(false)

  const setPaso = (n) => {
    setPasoState(n)
    try { localStorage.setItem(PASO_KEY, String(n)) } catch {}
  }

  useEffect(() => {
    if (!empresaId) { setLoading(false); return }

    Promise.all([
      getCampanas(empresaId),
      getIntegraciones(empresaId),
    ]).then(async ([camps, ints]) => {
      setIntegraciones(ints)
      // Buscar campaña activa (borrador o en producción)
      const activa = camps.find(c => ['borrador', 'en_produccion', 'publicando'].includes(c.estado))
      if (activa) {
        const ps = await getPiezasByCampana(activa.id)
        setCampana(activa)
        setPiezas(ps)
        setGuionData(activa.guion_longform ? { raw: activa.guion_longform, titulo: activa.nombre } : null)
        // DB state always wins — override any stale localStorage value
        setPaso(resumeStep(activa, ps))
      } else {
        // No active campaign → always start at paso 0
        setPaso(0)
      }
      setLoading(false)
    })
  }, [empresaId])

  /* ── Paso 1 → 2: crear o actualizar campaña con tema ── */
  const handlePaso1Next = async ({ semana_inicio, tema, contexto }) => {
    if (!campana) {
      const { data, error } = await saveCampana({
        empresa_id:     empresaId,
        nombre:         tema,
        tema_principal: tema,
        semana_inicio,
        contexto,
        estado:         'borrador',
      })
      if (error) { toast.error('Error al crear la campaña.'); return }
      setCampana(data)
    } else {
      await updateCampana(campana.id, {
        nombre:         tema,
        tema_principal: tema,
        semana_inicio,
        contexto,
      })
      setCampana(p => ({ ...p, nombre: tema, tema_principal: tema, semana_inicio, contexto }))
    }
    // Chat completó su función — limpiar su estado del localStorage
    try { localStorage.removeItem(CHAT_KEY) } catch {}
    setPaso(1)
  }

  /* ── Paso 2 → 3: guardar guion y generar piezas ── */
  const handlePaso2Next = async () => {
    if (!guionData?.raw) return

    // Guardar guion en campaña
    await updateCampana(campana.id, {
      guion_longform: guionData.raw,
      nombre:         guionData.titulo ?? campana.nombre,
      estado:         'en_produccion',
    })
    setCampana(p => ({
      ...p,
      guion_longform: guionData.raw,
      nombre:         guionData.titulo ?? p.nombre,
      estado:         'en_produccion',
    }))

    // Limpiar piezas anteriores (auto-generadas) para empezar con calendario vacío
    await deletePiezasByCampana(campana.id)
    setPiezas([])

    setPaso(2)
  }

  /* ── Paso 3: actualizar una pieza (archivo, caption) ── */
  const handlePiezaChange = async (piezaId, cambios) => {
    await updatePieza(piezaId, cambios)
    setPiezas(prev => prev.map(p => p.id === piezaId ? { ...p, ...cambios } : p))
  }

  /* ── Paso 4: activar campaña → n8n ── */
  const handleActivar = async () => {
    setActivando(true)
    const n8n = integraciones.find(i => i.plataforma === 'n8n' && i.activa)
    if (!n8n?.webhook_url) { toast.error('Configura el webhook de n8n primero.'); setActivando(false); return }

    const payload = {
      campana: {
        id:             campana.id,
        nombre:         campana.nombre,
        tema_principal: campana.tema_principal,
        semana_inicio:  campana.semana_inicio,
      },
      piezas: piezas
        .filter(p => p.archivo_url)
        .map(p => ({
          id:                p.id,
          tipo:              p.tipo,
          plataformas:       p.plataformas,
          fecha_publicacion: p.fecha_publicacion,
          archivo_url:       p.archivo_url,
          caption:           p.caption,
        })),
    }

    try {
      await fetch(n8n.webhook_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } catch {
      // Webhook puede no soportar CORS — lo intentamos igualmente
    }

    await updateCampana(campana.id, { estado: 'publicando', n8n_enviado: true })
    setCampana(p => ({ ...p, estado: 'publicando', n8n_enviado: true }))
    // Limpiar estado guardado del wizard
    try { localStorage.removeItem(PASO_KEY); localStorage.removeItem(CHAT_KEY) } catch {}
    toast.success('¡Campaña enviada a n8n!')
    setActivando(false)
  }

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
        <p className="text-text-muted text-sm max-w-xs">
          Tu cuenta no tiene empresa asignada. Pide a un administrador que te asigne una empresa para usar el módulo de Marketing.
        </p>
      </div>
    )
  }

  /* Paso 0 — chat ocupa toda la altura disponible, sin padding ni max-width */
  if (paso === 0) {
    return (
      <div className="h-full flex flex-col">
        <Paso1Tema onNext={handlePaso1Next} />
      </div>
    )
  }

  return (
    <div className={`p-6 mx-auto ${paso === 2 ? 'max-w-6xl' : 'max-w-3xl'}`}>
      <Stepper paso={paso} />

      <AnimatePresence mode="wait">
        {paso === 1 && campana && (
          <Paso2Guion
            key="paso2"
            tema={campana.tema_principal ?? campana.nombre}
            contexto={campana.contexto}
            audiencia={campana.audiencia ?? []}
            campanaId={campana.id}
            initialGuion={campana.guion_longform ?? null}
            onNext={handlePaso2Next}
            onBack={() => setPaso(0)}
            onGuionChange={setGuionData}
          />
        )}

        {paso === 2 && campana && (
          <Paso3Contenido
            key="paso3"
            campana={campana}
            piezas={piezas}
            guionRaw={guionData?.raw ?? campana.guion_longform ?? ''}
            empresaId={empresaId}
            empresaNombre={empresaNombre}
            onNext={() => setPaso(3)}
            onBack={() => setPaso(1)}
            onPiezaChange={handlePiezaChange}
          />
        )}

        {paso === 3 && campana && (
          <Paso4Publicar
            key="paso4"
            campana={campana}
            piezas={piezas}
            integraciones={integraciones}
            onBack={() => setPaso(2)}
            onActivar={handleActivar}
            activando={activando}
            onDeletePieza={async (id) => {
              await deletePieza(id)
              setPiezas(prev => prev.filter(p => p.id !== id))
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
