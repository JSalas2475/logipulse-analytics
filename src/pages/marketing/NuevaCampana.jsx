import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Loader2, ChevronLeft, ChevronRight, Check, Calendar } from 'lucide-react'
import Stepper from '../../components/ui/Stepper'
import ChatGuion from '../../components/marketing/ChatGuion'
import CalendarioSemanal from '../../components/marketing/CalendarioSemanal'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import { saveCampana, savePiezas, generarPiezasDefault } from '../../lib/marketingStorage'

const PASOS = ['Guion con AI', 'Semana y calendario', 'Resumen']

const TIPOS_RESUMEN = [
  'LQDedu', 'LQDhist', 'LQDlive', 'LQDseries', 'LQDfail',
  'LQDtierlist', 'LQDnews', 'Carrusel', 'PostSPLF', 'longform',
]

export default function NuevaCampana() {
  const { session } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [paso, setPaso] = useState(0)
  const [guardando, setGuardando] = useState(false)

  // Datos del guion (paso 1)
  const [guionTexto, setGuionTexto] = useState('')
  const [tituloGuion, setTituloGuion] = useState('')

  // Datos de la semana (paso 2)
  const [nombreCampana, setNombreCampana] = useState('')
  const [semanaInicio, setSemanaInicio] = useState(() => {
    // Default: próximo lunes
    const hoy = new Date()
    const dia = hoy.getDay()
    const diff = hoy.getDate() - dia + (dia === 0 ? -6 : 1) + 7
    hoy.setDate(diff)
    return hoy.toISOString().split('T')[0]
  })
  const [piezasCalendario, setPiezasCalendario] = useState([])

  const empresa_id = session?.empresa_id

  if (!empresa_id) {
    return (
      <div className="p-6">
        <div className="card text-center py-12">
          <p className="text-text-primary font-semibold mb-1">Sin empresa asignada</p>
          <p className="text-text-muted text-sm">
            Necesitas una empresa asociada para crear campanas.
          </p>
        </div>
      </div>
    )
  }

  /* ── Paso 1: el AI generó el guion ── */
  const handleGuionListo = (guion, titulo) => {
    setGuionTexto(guion)
    setTituloGuion(titulo)
    setNombreCampana(titulo)
    // Generar piezas del calendario con la semana actual
    const piezas = generarPiezasDefault(semanaInicio, empresa_id, 'temp')
    setPiezasCalendario(piezas)
    setPaso(1)
  }

  /* ── Paso 2: cambio de semana → regenerar calendario ── */
  const handleSemanaChange = (e) => {
    const val = e.target.value
    setSemanaInicio(val)
    if (val) {
      const piezas = generarPiezasDefault(val, empresa_id, 'temp')
      setPiezasCalendario(piezas)
    }
  }

  /* ── Paso 3: crear campaña en Supabase ── */
  const crearCampana = async () => {
    if (!nombreCampana.trim()) {
      toast.error('El nombre de la campana es obligatorio')
      return
    }
    if (!semanaInicio) {
      toast.error('Selecciona la semana de inicio')
      return
    }

    setGuardando(true)
    try {
      // Guardar campaña
      const { data: campana, error: errCampana } = await saveCampana({
        empresa_id,
        nombre:          nombreCampana.trim(),
        semana_inicio:   semanaInicio,
        tema_principal:  tituloGuion,
        guion_longform:  guionTexto,
        estado:          'borrador',
        created_by:      session.id,
      })
      if (errCampana) throw errCampana

      // Guardar piezas del calendario con el campana_id real
      const piezasConId = piezasCalendario.map(p => ({
        ...p,
        campana_id: campana.id,
        empresa_id,
      }))
      const { error: errPiezas } = await savePiezas(piezasConId)
      if (errPiezas) throw errPiezas

      toast.success('Campana creada correctamente')
      navigate(`/mkt/contenido/${campana.id}`)
    } catch (e) {
      toast.error(e.message ?? 'Error al crear la campana')
    } finally {
      setGuardando(false)
    }
  }

  // Contar piezas por tipo para el resumen
  const conteoTipos = TIPOS_RESUMEN.reduce((acc, tipo) => {
    acc[tipo] = piezasCalendario.filter(p => p.tipo === tipo).length
    return acc
  }, {})

  /* ── Contenido de cada paso ── */
  const contenidoPasos = [
    /* PASO 1 — Chat AI */
    <div key="paso1" className="space-y-4">
      <div>
        <h2 className="text-text-primary font-bold text-lg mb-1">
          Define el guion con AI
        </h2>
        <p className="text-text-muted text-sm">
          El asistente te hara 6 preguntas y generara el guion completo del Longform y los clips derivados.
        </p>
      </div>
      <div className="card min-h-[520px] flex flex-col">
        <ChatGuion onGuionListo={handleGuionListo} />
      </div>
    </div>,

    /* PASO 2 — Semana y calendario */
    <div key="paso2" className="space-y-6">
      <div>
        <h2 className="text-text-primary font-bold text-lg mb-1">
          Configura la semana
        </h2>
        <p className="text-text-muted text-sm">
          Selecciona el lunes de inicio. El calendario se genera automaticamente con el plan de publicaciones.
        </p>
      </div>

      {/* Campos principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Nombre de la campana</label>
          <input
            type="text"
            value={nombreCampana}
            onChange={e => setNombreCampana(e.target.value)}
            className="input"
            placeholder="Ej: IA en manufactura — Semana 1"
          />
        </div>
        <div>
          <label className="label">Semana de inicio (lunes)</label>
          <div className="relative">
            <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input
              type="date"
              value={semanaInicio}
              onChange={handleSemanaChange}
              className="input pl-9"
            />
          </div>
          <p className="text-text-muted text-xs mt-1">
            Las publicaciones empiezan el viernes de esa semana (+4 dias).
          </p>
        </div>
      </div>

      {/* Vista previa del calendario */}
      <div>
        <h3 className="text-text-primary font-semibold text-sm mb-3 flex items-center gap-2">
          <Calendar size={15} className="text-accent" />
          Vista previa del calendario
          <span className="text-text-muted text-xs font-normal">
            ({piezasCalendario.length} piezas generadas)
          </span>
        </h3>
        {piezasCalendario.length > 0 ? (
          <CalendarioSemanal
            piezas={piezasCalendario}
            semanaInicio={new Date(semanaInicio + 'T00:00:00')}
          />
        ) : (
          <div className="card text-center py-8 text-text-muted text-sm">
            Selecciona una semana para ver el calendario
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setPaso(0)}
          className="btn-secondary flex items-center gap-2"
        >
          <ChevronLeft size={15} />
          Atras
        </button>
        <button
          onClick={() => setPaso(2)}
          disabled={!nombreCampana.trim() || !semanaInicio}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          Continuar
          <ChevronRight size={15} />
        </button>
      </div>
    </div>,

    /* PASO 3 — Resumen */
    <div key="paso3" className="space-y-6">
      <div>
        <h2 className="text-text-primary font-bold text-lg mb-1">
          Resumen de la campana
        </h2>
        <p className="text-text-muted text-sm">
          Revisa los detalles antes de crear la campana.
        </p>
      </div>

      {/* Datos principales */}
      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-text-muted text-xs mb-0.5">Nombre</p>
            <p className="text-text-primary font-semibold">{nombreCampana}</p>
          </div>
          <div>
            <p className="text-text-muted text-xs mb-0.5">Semana de inicio</p>
            <p className="text-text-primary font-semibold">
              {semanaInicio
                ? new Date(semanaInicio + 'T00:00:00').toLocaleDateString('es-MX', {
                    weekday: 'long', day: 'numeric', month: 'long',
                  })
                : '—'}
            </p>
          </div>
        </div>
        <div>
          <p className="text-text-muted text-xs mb-0.5">Total de piezas</p>
          <p className="text-text-primary font-semibold text-xl">{piezasCalendario.length} piezas</p>
        </div>
      </div>

      {/* Desglose por tipo */}
      <div className="card">
        <p className="text-text-secondary text-sm font-medium mb-3">Desglose por tipo de contenido</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {TIPOS_RESUMEN.filter(t => conteoTipos[t] > 0).map(tipo => (
            <div key={tipo} className="flex items-center justify-between bg-bg-tertiary rounded-md px-3 py-2">
              <span className="text-text-secondary text-xs font-medium">{tipo}</span>
              <span className="text-accent font-bold text-sm">{conteoTipos[tipo]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Guion preview */}
      {guionTexto && (
        <div className="card">
          <p className="text-text-secondary text-sm font-medium mb-2">Guion generado</p>
          <div className="max-h-40 overflow-y-auto">
            <pre className="text-text-muted text-xs font-sans whitespace-pre-wrap leading-relaxed">
              {guionTexto.slice(0, 600)}{guionTexto.length > 600 ? '...' : ''}
            </pre>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => setPaso(1)}
          className="btn-secondary flex items-center gap-2"
        >
          <ChevronLeft size={15} />
          Atras
        </button>
        <button
          onClick={crearCampana}
          disabled={guardando}
          className="btn-primary flex items-center gap-2"
        >
          {guardando ? (
            <><Loader2 size={15} className="animate-spin" /> Creando...</>
          ) : (
            <><Check size={15} /> Crear campana</>
          )}
        </button>
      </div>
    </div>,
  ]

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-8">
        <button
          onClick={() => navigate('/mkt/contenido')}
          className="flex items-center gap-1.5 text-text-muted hover:text-text-primary transition-colors text-sm mb-4"
        >
          <ChevronLeft size={15} />
          Volver a campanas
        </button>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Nueva campana</h1>
        <p className="text-text-secondary text-sm">
          Crea el guion, configura la semana y genera el calendario de publicaciones.
        </p>
      </div>

      <Stepper
        steps={PASOS}
        currentStep={paso}
        onStepClick={i => i < paso && setPaso(i)}
        content={
          <motion.div
            key={paso}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            {contenidoPasos[paso]}
          </motion.div>
        }
      />
    </div>
  )
}
