import { useEffect, useState } from 'react'
import { Loader2, Filter } from 'lucide-react'
import CalendarioSemanal from '../../components/marketing/CalendarioSemanal'
import { useAuth } from '../../context/AuthContext'
import { getPiezasByEmpresa } from '../../lib/marketingStorage'

const PLATAFORMAS = [
  { value: 'all',       label: 'Todas las plataformas' },
  { value: 'youtube',   label: 'YouTube'   },
  { value: 'linkedin',  label: 'LinkedIn'  },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook',  label: 'Facebook'  },
]

export default function CalendarioContenido() {
  const { session } = useAuth()
  const [piezas, setPiezas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtro, setFiltro] = useState('all')

  useEffect(() => {
    if (!session?.empresa_id) { setCargando(false); return }

    // Cargar piezas de los próximos 90 días
    const desde = new Date()
    desde.setDate(desde.getDate() - 30)
    const hasta = new Date()
    hasta.setDate(hasta.getDate() + 90)

    getPiezasByEmpresa(session.empresa_id, desde.toISOString(), hasta.toISOString())
      .then(setPiezas)
      .finally(() => setCargando(false))
  }, [session?.empresa_id])

  return (
    <div className="p-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary mb-0.5">Calendario de publicaciones</h2>
          <p className="text-text-muted text-sm">
            Vista semanal de todas las piezas programadas
          </p>
        </div>

        {/* Filtro de plataforma */}
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-text-muted" />
          <select
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
            className="bg-bg-tertiary border border-border rounded-md px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent"
          >
            {PLATAFORMAS.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Leyenda de tipos */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { tipo: 'LQDedu',      color: '#3B82F6' },
          { tipo: 'LQDhist',     color: '#8B5CF6' },
          { tipo: 'LQDlive',     color: '#22C55E' },
          { tipo: 'LQDseries',   color: '#F97316' },
          { tipo: 'LQDfail',     color: '#EF4444' },
          { tipo: 'LQDtierlist', color: '#EAB308' },
          { tipo: 'LQDnews',     color: '#6B7280' },
          { tipo: 'Carrusel',    color: '#EC4899' },
          { tipo: 'PostSPLF',    color: '#06B6D4' },
          { tipo: 'Longform',    color: '#F59E0B' },
        ].map(({ tipo, color }) => (
          <div key={tipo} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
            <span className="text-text-muted text-xs">{tipo}</span>
          </div>
        ))}
      </div>

      {/* Calendario */}
      {cargando ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-accent" />
        </div>
      ) : (
        <CalendarioSemanal
          piezas={piezas}
          filtroPlataforma={filtro}
        />
      )}

      {!cargando && piezas.length === 0 && (
        <div className="text-center py-12 text-text-muted text-sm mt-4">
          No hay piezas programadas en este periodo. Crea una nueva campana para comenzar.
        </div>
      )}
    </div>
  )
}
