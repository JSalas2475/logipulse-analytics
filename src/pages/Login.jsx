import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Radio, Truck, ShieldAlert, Activity } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LogiPulseDark from '../assets/LogiPulseDark.svg'

const METRICS = [
  { label: 'OTD global', value: '94.2%', icon: Activity },
  { label: 'Active shipments', value: '1,284', icon: Truck },
  { label: 'Open alerts', value: '17', icon: ShieldAlert },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password.trim()) {
      setError('Enter email and password.')
      return
    }
    setLoading(true)
    const result = await login(email.trim(), password.trim())
    setLoading(false)
    if (result.ok) {
      navigate('/dashboard', { replace: true })
    } else {
      setError(result.error ?? 'Invalid credentials.')
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-bg-primary">
      {/* Panel operacional */}
      <div className="hidden lg:flex flex-col justify-between p-10 bg-[#0B1220] text-white border-r border-border">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <Radio size={22} className="text-sky-400" />
            <span className="font-bold text-lg tracking-tight">LogiPulse Analytics</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight max-w-md">
            Control Tower for supply chain
          </h1>
          <p className="text-slate-400 text-sm mt-3 max-w-md leading-relaxed">
            Transport KPIs, freight audit, operational risk, and EDI ingestion in one platform.
          </p>
        </div>

        <div className="space-y-3">
          {METRICS.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <Icon size={16} className="text-sky-400" />
                <span className="text-sm text-slate-300">{label}</span>
              </div>
              <span className="font-mono text-sm font-semibold">{value}</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-500">v1.0.0-capstone · MSSE Quantic</p>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <img src={LogiPulseDark} alt="" className="h-8 w-8" />
            <span className="font-bold text-text-primary">LogiPulse Analytics</span>
          </div>

          <h2 className="text-2xl font-bold text-text-primary">Sign in</h2>
          <p className="text-text-secondary text-sm mt-1 mb-6">Access your logistics control tower</p>

          {error && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-error-bg border border-error/30 text-error text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@company.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                autoComplete="email"
                disabled={loading}
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError('') }}
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide' : 'Show'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full h-11">
              {loading ? 'Verifying…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
