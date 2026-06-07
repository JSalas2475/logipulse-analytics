import EmptyState from '../../components/ui/EmptyState'
import { Megaphone } from 'lucide-react'

export default function MKTIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Marketing</h1>
      <p className="text-text-secondary text-sm mb-8">Campañas, seguimiento de leads y análisis de conversión</p>
      <EmptyState
        icon={Megaphone}
        title="Módulo Marketing en construcción"
        description="Próximamente podrás gestionar campañas, leads y analizar tu embudo de conversión."
      />
    </div>
  )
}
