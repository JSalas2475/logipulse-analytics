import EmptyState from '../../components/ui/EmptyState'
import { Network } from 'lucide-react'

export default function DOIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Desarrollo Organizacional</h1>
      <p className="text-text-secondary text-sm mb-8">Estructura, proyectos y gestión del cambio organizacional</p>
      <EmptyState
        icon={Network}
        title="Módulo en construcción"
        description="Próximamente podrás gestionar la estructura organizacional, proyectos de cambio y seguimiento de iniciativas."
      />
    </div>
  )
}
