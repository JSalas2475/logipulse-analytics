import { TrendingDown, TrendingUp, Minus } from 'lucide-react'

export function TrendIndicator({ value }) {
  const n = Number(value)
  if (Number.isNaN(n) || n === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-text-muted">
        <Minus size={12} /> 0%
      </span>
    )
  }
  const up = n > 0
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? 'text-success' : 'text-error'}`}>
      {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {Math.abs(n).toFixed(1)}%
    </span>
  )
}
