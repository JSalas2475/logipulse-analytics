import EmptyState from '../../components/ui/EmptyState'
import { Package } from 'lucide-react'

export default function INVIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Inventario</h1>
      <p className="text-text-secondary text-sm mb-8">Productos, almacenes y movimientos de stock</p>
      <EmptyState
        icon={Package}
        title="Módulo Inventario en construcción"
        description="Aquí administrarás tus productos, almacenes y el control de entradas y salidas."
      />
    </div>
  )
}
