import EmptyState from '../../components/ui/EmptyState'
import { Truck } from 'lucide-react'

export default function FINIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Freight Audit & Carrier Analytics</h1>
      <p className="text-text-secondary text-sm mb-8">Evaluación de carriers, costos de fletes y discrepancias en facturación</p>
      <EmptyState
        icon={Truck}
        title="Módulo en construcción"
        description="Próximamente analizarás rendimiento de transportistas, costos por milla, penalizaciones y auditoría de fletes."
      />
    </div>
  )
}
