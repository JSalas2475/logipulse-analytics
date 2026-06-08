import EmptyState from '../../components/ui/EmptyState'
import { ShieldCheck } from 'lucide-react'

export default function AdminIndex() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-text-primary mb-1">Administration</h1>
      <p className="text-text-secondary text-sm mb-8">Manage users, companies, and system profiles</p>
      <EmptyState
        icon={ShieldCheck}
        title="Admin panel under construction"
        description="Here you will manage system users, assign profiles, and administer client companies."
      />
    </div>
  )
}
