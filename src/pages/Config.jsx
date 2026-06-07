import EmptyState from '../components/ui/EmptyState'
import { Settings } from 'lucide-react'

export default function Config() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Configuración</h1>
      <p className="text-text-secondary text-sm mb-8">Preferencias y ajustes de tu cuenta</p>
      <EmptyState
        icon={Settings}
        title="Configuración en construcción"
        description="Próximamente podrás personalizar tu cuenta, notificaciones y preferencias del sistema."
      />
    </div>
  )
}
