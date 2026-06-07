import EmptyState from '../../components/ui/EmptyState'
import { ShieldAlert } from 'lucide-react'

export default function LGLIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Supply Chain Risk & Compliance</h1>
      <p className="text-text-secondary text-sm mb-8">Monitoreo de disrupciones, aduanas y cumplimiento de contratos logísticos</p>
      <EmptyState
        icon={ShieldAlert}
        title="Módulo en construcción"
        description="Próximamente monitorearás alertas climáticas, estatus de aduanas, riesgos en rutas y cumplimiento normativo."
      />
    </div>
  )
}
