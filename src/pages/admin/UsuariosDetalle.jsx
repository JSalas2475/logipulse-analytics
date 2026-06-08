import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Eye, EyeOff, ToggleLeft, ToggleRight, Sparkles, Copy, Check, X, ShieldAlert } from 'lucide-react'
import { getPerfilById, updatePerfil, updateUsuarioPassword, updateUsuarioEmail, getAuthUserById, getEmpresas } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import { MODULE_LABELS } from '../../data/mockData'
import { ALL_MODULE_IDS } from '../../config/modules'

// Genera contraseña segura: 14 chars con mayús, minús, número y símbolo garantizados.
function generarPasswordSegura() {
  const mayus   = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const minus   = 'abcdefghijkmnopqrstuvwxyz'
  const nums    = '23456789'
  const simb    = '!@#$%&*?'
  const todos   = mayus + minus + nums + simb
  const arr     = new Uint32Array(10)
  crypto.getRandomValues(arr)
  const pickFrom = (set, idx) => set[arr[idx] % set.length]
  const base = [
    pickFrom(mayus, 0),
    pickFrom(minus, 1),
    pickFrom(nums,  2),
    pickFrom(simb,  3),
  ]
  for (let i = 4; i < 14; i++) {
    const extra = new Uint32Array(1)
    crypto.getRandomValues(extra)
    base.push(todos[extra[0] % todos.length])
  }
  // Fisher-Yates shuffle
  for (let i = base.length - 1; i > 0; i--) {
    const r = new Uint32Array(1)
    crypto.getRandomValues(r)
    const j = r[0] % (i + 1)
    ;[base[i], base[j]] = [base[j], base[i]]
  }
  return base.join('')
}

export default function UsuariosDetalle() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const toast    = useToast()

  const [usuario, setUsuario]   = useState(null)
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)

  const [form, setForm]                       = useState(null)
  const [errors, setErrors]                   = useState({})
  const [showPassword, setShowPassword]       = useState(false)
  const [passwordReveal, setPasswordReveal]   = useState(null) // contraseña recién generada para mostrar en modal
  const [copiado, setCopiado]                 = useState(false)

  useEffect(() => {
    Promise.all([getPerfilById(id), getEmpresas(), getAuthUserById(id)]).then(([u, e, { data: authUser }]) => {
      setUsuario(u)
      setEmpresas(e)
      if (u) {
        const partes   = (u.nombre ?? '').split(' ')
        const nombre   = partes[0] ?? ''
        const apellido = partes.slice(1).join(' ')
        setForm({
          nombre,
          apellido,
          email:             authUser?.email      ?? u.email ?? '',
          password:          '',
          empresa_id:        u.empresa_id        ?? '',
          modulos_asignados: u.modulos_asignados ?? [],
          activo:            u.activo            ?? true,
        })
      }
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[1, 2, 3].map(i => <div key={i} className="h-10 rounded-lg bg-bg-tertiary animate-pulse" />)}
      </div>
    )
  }

  if (!usuario || !form) {
    return (
      <div className="p-6">
        <p className="text-text-muted text-sm">User not found.</p>
        <button onClick={() => navigate('/admin/usuarios')} className="btn-secondary mt-4">
          Back to list
        </button>
      </div>
    )
  }

  const empresaSeleccionada = empresas.find(e => e.id === form.empresa_id)
  const modulosDisponibles  = empresaSeleccionada?.modulos_habilitados ?? ALL_MODULE_IDS

  const handleEmpresaChange = (empresaId) => {
    const empresa     = empresas.find(e => e.id === empresaId)
    const habilitados = empresa?.modulos_habilitados ?? ALL_MODULE_IDS
    setForm(p => ({
      ...p,
      empresa_id:        empresaId,
      modulos_asignados: p.modulos_asignados.filter(m => habilitados.includes(m)),
    }))
  }

  const toggleModulo = (mod) => {
    setForm(prev => ({
      ...prev,
      modulos_asignados: prev.modulos_asignados.includes(mod)
        ? prev.modulos_asignados.filter(m => m !== mod)
        : [...prev.modulos_asignados, mod],
    }))
    setErrors(p => ({ ...p, modulos: undefined }))
  }

  const handleSave = async () => {
    const e = {}
    if (!form.nombre.trim()) e.nombre = 'Name is required.'
    if (!form.email.trim())  e.email  = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email.'
    if (form.password && form.password.length < 6) e.password = 'Minimum 6 characters.'
    if (form.modulos_asignados.length === 0) e.modulos = 'Assign at least one module.'
    if (Object.keys(e).length > 0) {
      setErrors(e)
      toast.warning('Fix the highlighted fields.')
      return
    }

    setSaving(true)

    const { error: profileError } = await updatePerfil(id, {
      nombre:            `${form.nombre.trim()} ${form.apellido.trim()}`.trim(),
      empresa_id:        form.empresa_id || null,
      empresa_nombre:    empresaSeleccionada?.nombre ?? null,
      modulos_asignados: form.modulos_asignados,
      activo:            form.activo,
    })

    if (profileError) {
      setSaving(false)
      toast.error('Failed to update profile.')
      return
    }

    const { error: emailError } = await updateUsuarioEmail(id, form.email.trim().toLowerCase())
    if (emailError) {
      setSaving(false)
      toast.error('Profile saved, but email could not be updated.')
      return
    }

    let passwordCambiada = null
    if (form.password) {
      const { error: passError } = await updateUsuarioPassword(id, form.password)
      if (passError) {
        setSaving(false)
        toast.error('Profile saved, but password could not be changed.')
        return
      }
      passwordCambiada = form.password
    }

    setSaving(false)
    toast.success('User updated successfully')

    if (passwordCambiada) {
      // Mostrar modal one-time con la nueva contraseña antes de navegar
      setPasswordReveal(passwordCambiada)
      setForm(p => ({ ...p, password: '' }))
    } else {
      navigate('/admin/usuarios')
    }
  }

  const handleGenerarPassword = () => {
    const nueva = generarPasswordSegura()
    setForm(p => ({ ...p, password: nueva }))
    setShowPassword(true)
    setErrors(p => ({ ...p, password: undefined }))
  }

  const handleCopiarPassword = async () => {
    if (!passwordReveal) return
    try {
      await navigator.clipboard.writeText(passwordReveal)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      toast.error('Could not copy to clipboard.')
    }
  }

  const handleCerrarReveal = () => {
    setPasswordReveal(null)
    setCopiado(false)
    navigate('/admin/usuarios')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/usuarios')}
          className="text-text-muted hover:text-text-primary transition-colors"
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-text-primary">{usuario.nombre}</h2>
          <p className="text-text-muted text-xs mt-0.5">{usuario.email}</p>
        </div>
      </div>

      <div className="card space-y-5 max-w-lg">

        {/* Nombre + Apellido */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">First name <span className="text-error">*</span></label>
            <input
              type="text"
              className={`input ${errors.nombre ? 'border-error' : ''}`}
              value={form.nombre}
              onChange={e => { setForm(p => ({ ...p, nombre: e.target.value })); setErrors(p => ({ ...p, nombre: undefined })) }}
            />
            {errors.nombre && <p className="text-error text-xs mt-1">{errors.nombre}</p>}
          </div>
          <div>
            <label className="label">Last name</label>
            <input
              type="text"
              className="input"
              value={form.apellido}
              onChange={e => setForm(p => ({ ...p, apellido: e.target.value }))}
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="label">Email <span className="text-error">*</span></label>
          <input
            type="email"
            className={`input ${errors.email ? 'border-error' : ''}`}
            value={form.email}
            onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: undefined })) }}
          />
          {errors.email && <p className="text-error text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Contraseña (opcional) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="label !mb-0">New password</label>
            <button
              type="button"
              onClick={handleGenerarPassword}
              className="text-xs font-medium text-accent hover:text-accent/80 transition-colors flex items-center gap-1.5"
            >
              <Sparkles size={13} />
              Generate secure
            </button>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className={`input pr-10 ${errors.password ? 'border-error' : ''}`}
              placeholder="Leave blank to keep unchanged"
              value={form.password}
              onChange={e => { setForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: undefined })) }}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <p className="text-error text-xs mt-1">{errors.password}</p>}
          <p className="text-text-muted text-xs mt-1.5">
            For security, the current password cannot be viewed. Generate a new one and share it with the user.
          </p>
        </div>

        {/* Empresa */}
        <div>
          <label className="label">Company</label>
          <select
            className="input"
            value={form.empresa_id ?? ''}
            onChange={e => handleEmpresaChange(e.target.value)}
          >
            <option value="">No company assigned</option>
            {empresas.map(e => (
              <option key={e.id} value={e.id}>{e.nombre}</option>
            ))}
          </select>
        </div>

        {/* Módulos */}
        <div>
          <label className="label">Assigned modules <span className="text-error">*</span></label>
          <div className="flex flex-wrap gap-2 mt-1">
            {modulosDisponibles.map(mod => (
              <button
                key={mod}
                type="button"
                onClick={() => toggleModulo(mod)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  form.modulos_asignados.includes(mod)
                    ? 'bg-accent/20 text-accent border-accent/40'
                    : 'bg-bg-tertiary text-text-muted border-border hover:border-border-strong'
                }`}
              >
                <span className="font-bold">{mod}</span>
                <span className="ml-1.5 text-current/70">— {MODULE_LABELS[mod]}</span>
              </button>
            ))}
          </div>
          {errors.modulos && <p className="text-error text-xs mt-1">{errors.modulos}</p>}
        </div>

        {/* Estado */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setForm(p => ({ ...p, activo: !p.activo }))}
            className="text-accent"
            aria-label="Toggle status"
          >
            {form.activo
              ? <ToggleRight size={28} className="text-success" />
              : <ToggleLeft  size={28} className="text-text-muted" />
            }
          </button>
          <p className="text-text-primary text-sm font-medium">
            Status: {form.activo ? 'Active' : 'Inactive'}
          </p>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3 pt-2 border-t border-border">
          <button type="button" onClick={() => navigate('/admin/usuarios')} className="btn-secondary" disabled={saving}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Save size={15} />
            }
            Save changes
          </button>
        </div>
      </div>

      {/* Modal one-time: revela la nueva contraseña al admin */}
      {passwordReveal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reveal-title"
        >
          <div className="card max-w-md w-full space-y-4 border border-accent/30">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert size={20} className="text-accent" />
                <h3 id="reveal-title" className="text-text-primary font-bold text-base">
                  New password generated
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCerrarReveal}
                className="text-text-muted hover:text-text-primary"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-text-muted text-xs leading-relaxed">
              This is the <strong className="text-text-primary">only time</strong> you will see this
              password. Copy it now and share it with the user through a secure channel. Once
              you close this window, it cannot be recovered — you will need to generate another.
            </p>

            <div className="flex items-center gap-2 bg-bg-tertiary rounded-lg p-3 border border-border">
              <code className="flex-1 text-text-primary font-mono text-sm break-all select-all">
                {passwordReveal}
              </code>
              <button
                type="button"
                onClick={handleCopiarPassword}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  copiado
                    ? 'bg-success/20 text-success border-success/40'
                    : 'bg-accent/20 text-accent border-accent/40 hover:bg-accent/30'
                }`}
              >
                {copiado ? <Check size={13} /> : <Copy size={13} />}
                {copiado ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-border">
              <button
                type="button"
                onClick={handleCerrarReveal}
                className="btn-primary"
              >
                Got it, I saved it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
