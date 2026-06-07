import { ChevronLeft, ChevronRight } from 'lucide-react'
import { fmtFechaCorta } from './constants'

export default function WeekTopBar({ weekDays, onBack, onNext, canAdvance }) {
  const start = weekDays[0]
  const end   = weekDays[6]

  return (
    <div className="flex items-center justify-between gap-4 mb-4">
      <div>
        <h3 className="text-base font-semibold text-text-primary">Calendario de contenido</h3>
        <p className="text-xs text-text-muted mt-0.5">
          {fmtFechaCorta(start)} — {fmtFechaCorta(end)}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button onClick={onBack} className="btn-secondary flex items-center gap-1.5 text-sm">
          <ChevronLeft size={14} /> Atrás
        </button>
        <button
          onClick={onNext}
          disabled={!canAdvance}
          className="btn-primary flex items-center gap-1.5 text-sm disabled:opacity-50"
        >
          Ir a publicar <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
