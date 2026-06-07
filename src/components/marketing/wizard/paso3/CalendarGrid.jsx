import { AnimatePresence } from 'framer-motion'
import { DIA_NOMBRES, toDateKey } from './constants'
import EventChip from './EventChip'

export default function CalendarGrid({ weekDays, piezasByDay, tiposMap, onChipClick }) {
  const today = toDateKey(new Date())

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <div className="grid min-w-[840px]" style={{ gridTemplateColumns: `repeat(7, minmax(120px, 1fr))` }}>

        {/* Header */}
        {weekDays.map(day => {
          const key     = toDateKey(day)
          const isToday = key === today
          return (
            <div
              key={key}
              className={`px-2 py-2.5 border-b border-r last:border-r-0 border-border text-center
                ${isToday ? 'bg-accent/10' : 'bg-bg-secondary'}`}
            >
              <p className={`text-[11px] font-semibold uppercase tracking-wide
                ${isToday ? 'text-accent' : 'text-text-muted'}`}>
                {DIA_NOMBRES[day.getDay()]}
              </p>
              <p className={`text-base font-bold mt-0.5
                ${isToday ? 'text-accent' : 'text-text-primary'}`}>
                {day.getDate()}
              </p>
            </div>
          )
        })}

        {/* Body */}
        {weekDays.map(day => {
          const key    = toDateKey(day)
          const piezas = piezasByDay.get(key) ?? []

          return (
            <div
              key={key}
              className="border-r last:border-r-0 border-border bg-bg-primary p-1.5 flex flex-col gap-1 min-h-[160px]"
            >
              <AnimatePresence>
                {piezas.map(p => (
                  <EventChip key={p.id} pieza={p} tiposMap={tiposMap} onClick={() => onChipClick(p)} />
                ))}
              </AnimatePresence>
            </div>
          )
        })}

      </div>
    </div>
  )
}
