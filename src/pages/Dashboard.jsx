import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import LeadsBarChart from '../components/dashboard/LeadsBarChart'
import PendientesDashboardCard from '../components/dashboard/PendientesDashboardCard'
import GradientText from '../components/ui/GradientText'

const NAME_GRADIENT = ['#0EA5E9', '#10B981', '#0B1220', '#10B981', '#0EA5E9']

function DashboardUsuario() {
  const { session } = useAuth()

  const hora   = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">
          {saludo},{' '}
          <GradientText colors={NAME_GRADIENT} animationSpeed={4}>
            {session?.nombre?.split(' ')[0]}
          </GradientText>
        </h1>
        <p className="text-text-secondary text-sm mt-2">
          Control Tower — KPIs de transporte en tiempo real
        </p>
      </motion.div>

      {/* Grid: 2 columnas en desktop, 1 en mobile */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <LeadsBarChart />
        <PendientesDashboardCard />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { session } = useAuth()
  if (session?.rol === 'superadmin') return <Navigate to="/admin/empresas" replace />
  return <DashboardUsuario />
}
