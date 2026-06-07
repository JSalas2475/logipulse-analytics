import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Eye, EyeOff } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'
import { getEmpresas, createUsuario } from '../../lib/storage'
import { MODULE_LABELS } from '../../data/mockData'

const TODOS_LOS_MODULOS = ['FIN', 'MKT', 'DO', 'LGL']

export default function UsuariosNuevo() {
  const navigate = useNavigate()
  const toast    = useToast()

  const [empresas, setEmpresas]         = useState([])
  const [loadingEmpresas, setLoadingEmpresas] = useState(true)

  useEffect(() => {
    getEmpresas().then(data => {
      setEmpresas(data)
      setLoadingEmpresas(false)
    })
  }, [])

  const [form, setForm] = useState({
    nombre:            '',
    apellido:          '',
    email:             '',
    password:          '',
    empresa_id:        '',
    modulos_asignados: [...TODOS_LOS_MODULOS],
  })
  const [errors, setErrors]             = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving]             = useState(false)

  const empresaSeleccionada = empresas.find(e => e.id === form.empresa_id)
  const modulosDisponibles  = empresaSeleccionada?.modulos_habilitados ?? TODOS_LOS_MODULOS

  const handleEmpresaChange = (empresaId) => {
    const empresa    = empresas.find(e => e.id === empresaId)
    const habilitados = empresa?.modulos_habilitados ?? TODOS_LOS_MODULOS
    setForm(p => ({ ...p, empresa_id: empresaId, modulos_asignados: habilitados }))
  }

  const toggleModulo = (mod) => {
    setForm(prev => ({
      ...prev,
      modulos_asignados: prev.modulos_asignados.includes(mod)
        ? prev.modulos_asignados.filter(m => m !== mod)
        : [...prev.modulos_asignados, mod],
    }))
  }

  const guardarUsuario = async () => {
    const e = {}
    if (!form.nombre.trim())   e.nombre   = 'El nombre es obligatorio.'
    if (!form.email.trim())    e.email    = 'El correo es obligatorio.'
    if (!form.password)        e.password = 'La contraseña es obligatoria.'
    else if (form.password.length < 6) e.password = 'Mínimo 6 caracteres.'
    if (Object.keys(e).length > 0) {
      setErrors(e)
      toast.warning('Corrige los campos marcados antes de continuar.')
      return
    }

    setSaving(true)
    const nombre = form.apellido.trim()
      ? `${form.nombre.trim()} ${form.apellido.trim()}`
      : form.nombre.trim()

    const { data, error } = await createUsuario({
      email:             form.email.trim().toLowerCase(),
      password:          form.password,
      nombre,
      empresa_id:        form.empresa_id || null,
      empresa_nombre:    empresaSeleccionada?.nombre ?? null,
      modulos_asignados: form.modulos_asignados.length > 0 ? form.modulos_asignados : [...TODOS_LOS_MODULOS],
    })

    setSaving(false)

    if (error) {
      const msg = error.message?.includes('already registered')
        ? 'Ya existe un usuario con ese correo.'
        : (error.message ?? 'Error al crear el usuario.')
      setErrors(p => ({ ...p, email: msg }))
      toast.error(msg)
      return
    }

    toast.success('Usuario creado correctamente')
    navigate('/admin/usuarios')
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/usuarios')}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-bg-secondary border border-border text-text-secondary hover:text-text-primary transition-all shadow-xs"
          aria-label="Volver"
        >
          <ArrowLeft size={17} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">Nuevo usuario</h2>
          <p className="text-text-muted text-sm mt-0.5">Completa los datos para crear un acceso</p>
        </div>
      </div>

      <div className="card space-y-5 max-w-2xl">

        {/* Nombre + Apellido */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Nombre <span className="text-error">*</span></label>
            <input
              type="text"
              className={`input ${errors.nombre ? 'border-error' : ''}`}
              placeholder="Juan"
              value={form.nombre}
              onChange={e => { setForm(p => ({ ...p, nombre: e.target.value })); setErrors(p => ({ ...p, nombre: undefined })) }}
            />
            {errors.nombre && <p className="text-error text-xs mt-1">{errors.nombre}</p>}
          </div>
          <div>
            <label className="label">Apellido</label>
            <input
              type="text"
              className="input"
              placeholder="Pérez"
              value={form.apellido}
              onChange={e => setForm(p => ({ ...p, apellido: e.target.value }))}
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="label">Correo electrónico <span className="text-error">*</span></label>
          <input
            type="email"
            className={`input ${errors.email ? 'border-error' : ''}`}
            placeholder="usuario@empresa.mx"
            value={form.email}
            onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: undefined })) }}
          />
          {errors.email && <p className="text-error text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Contraseña */}
        <div>
          <label className="label">Contraseña inicial <span className="text-error">*</span></label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className={`input pr-10 ${errors.password ? 'border-error' : ''}`}
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={e => { setForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: undefined })) }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-all"
              tabIndex={-1}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <p className="text-error text-xs mt-1">{errors.password}</p>}
        </div>

        {/* Empresa */}
        <div>
          <label className="label">Empresa</label>
          <select
            className="input"
            value={form.empresa_id}
            onChange={e => handleEmpresaChange(e.target.value)}
            disabled={loadingEmpresas}
          >
            <option value="">Sin empresa asignada</option>
            {empresas.map(e => (
              <option key={e.id} value={e.id}>{e.nombre}</option>
            ))}
          </select>
        </div>

        {/* Módulos */}
        <div>
          <label className="label">Módulos asignados</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {modulosDisponibles.map(mod => {
              const active = form.modulos_asignados.includes(mod)
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => toggleModulo(mod)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? 'chip-lavender'
                      : 'bg-bg-tertiary text-text-muted hover:text-text-primary'
                  }`}
                >
                  <span className="font-bold">{mod}</span>
                  <span className="ml-1.5 opacity-70">— {MODULE_LABELS[mod]}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3 pt-2 border-t border-border">
          <button type="button" onClick={() => navigate('/admin/usuarios')} className="btn-secondary" disabled={saving}>
            Cancelar
          </button>
          <button type="button" onClick={guardarUsuario} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Save size={15} />
            }
            Crear usuario
          </button>
        </div>
      </div>
    </div>
  )
}
