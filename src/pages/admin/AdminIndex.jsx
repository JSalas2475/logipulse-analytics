import EmptyState from '../../components/ui/EmptyState'
import { ShieldCheck } from 'lucide-react'

export default function AdminIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Administración</h1>
      <p className="text-text-secondary text-sm mb-8">Gestión de usuarios, empresas y perfiles del sistema</p>
      <EmptyState
        icon={ShieldCheck}
        title="Panel de administración en construcción"
        description="Aquí podrás gestionar usuarios del sistema, asignar perfiles y administrar empresas cliente."
      />
    </div>
  )
}
