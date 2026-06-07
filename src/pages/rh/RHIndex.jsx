import EmptyState from '../../components/ui/EmptyState'
import { UserCheck } from 'lucide-react'

export default function RHIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Recursos Humanos</h1>
      <p className="text-text-secondary text-sm mb-8">Empleados, nómina y gestión de asistencias</p>
      <EmptyState
        icon={UserCheck}
        title="Módulo RH en construcción"
        description="Próximamente podrás administrar empleados, calcular nómina y controlar asistencias."
      />
    </div>
  )
}
