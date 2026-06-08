import { useNavigate } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-6">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-warning/10 flex items-center justify-center">
            <AlertTriangle size={36} className="text-warning" strokeWidth={1.5} />
          </div>
        </div>
        <h1 className="text-7xl font-black text-text-primary mb-2">404</h1>
        <p className="text-text-secondary text-lg mb-1">Page not found</p>
        <p className="text-text-muted text-sm mb-8">The route you are looking for does not exist in LogiPulse.</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary">
          Back to home
        </button>
      </div>
    </div>
  )
}
