import EmptyState from '../../components/ui/EmptyState'
import { Users } from 'lucide-react'

export default function CRMIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">CRM</h1>
      <p className="text-text-secondary text-sm mb-8">Gestión de clientes, contactos y oportunidades</p>
      <EmptyState
        icon={Users}
        title="Módulo CRM en construcción"
        description="Este módulo estará disponible próximamente. Aquí podrás gestionar clientes, contactos y el pipeline de ventas."
      />
    </div>
  )
}
