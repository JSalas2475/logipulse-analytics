import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, ToggleLeft, ToggleRight } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'
import { saveEmpresa } from '../../lib/storage'
import { MODULE_LABELS } from '../../data/mockData'
import { ALL_MODULE_IDS } from '../../config/modules'
import DropZone from '../../components/ui/DropZone'
const INDUSTRIAS = [
  'Consulting', 'Construction', 'Pharmaceutical', 'Manufacturing',
  'Financial Services', 'Technology', 'Transportation & Logistics',
  'Retail', 'Education', 'Healthcare', 'Other',
]

export default function EmpresasNueva() {
  const navigate = useNavigate()
  const toast    = useToast()

  const [form, setForm] = useState({
    nombre:              '',
    ciudad:              '',
    industria:           '',
    modulos_habilitados: [],
    color_primario:      '#6366f1',
    logo_dark:           null,
    logo_light:          null,
    estado:              'activa',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const toggleModulo = (mod) => {
    setForm(prev => ({
      ...prev,
      modulos_habilitados: prev.modulos_habilitados.includes(mod)
        ? prev.modulos_habilitados.filter(m => m !== mod)
        : [...prev.modulos_habilitados, mod],
    }))
    setErrors(prev => ({ ...prev, modulos: undefined }))
  }

  const validate = () => {
    const e = {}
    if (!form.nombre.trim())  e.nombre  = 'Name is required.'
    if (!form.ciudad.trim())  e.ciudad  = 'City is required.'
    if (form.modulos_habilitados.length === 0) e.modulos = 'Select at least one module.'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length > 0) {
      setErrors(e2)
      toast.warning('Fix the highlighted fields before continuing.')
      return
    }

    setSaving(true)
    const { error } = await saveEmpresa({
      nombre:              form.nombre.trim(),
      ciudad:              form.ciudad.trim(),
      industria:           form.industria || null,
      modulos_habilitados: form.modulos_habilitados,
      color_primario:      form.color_primario,
      logo_dark:           form.logo_dark ? form.logo_dark.name : null,
      logo_light:          form.logo_light ? form.logo_light.name : null,
      estado:              form.estado,
    })
    setSaving(false)

    if (error) {
      toast.error('Failed to create company.')
      return
    }

    toast.success('Company created successfully')
    navigate('/admin/empresas')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/empresas')}
          className="text-text-muted hover:text-text-primary transition-colors"
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-text-primary">New company</h2>
          <p className="text-text-muted text-xs mt-0.5">Register a new company on the platform</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="card space-y-5 max-w-2xl">

        {/* Nombre + Ciudad */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Company name <span className="text-error">*</span></label>
            <input
              type="text"
              className={`input ${errors.nombre ? 'border-error focus:border-error focus:ring-error' : ''}`}
              placeholder="e.g. Commercial Group MX"
              value={form.nombre}
              onChange={e => { setForm(p => ({ ...p, nombre: e.target.value })); setErrors(p => ({ ...p, nombre: undefined })) }}
            />
            {errors.nombre && <p className="text-error text-xs mt-1">{errors.nombre}</p>}
          </div>
          <div>
            <label className="label">City / Location <span className="text-error">*</span></label>
            <input
              type="text"
              className={`input ${errors.ciudad ? 'border-error focus:border-error focus:ring-error' : ''}`}
              placeholder="e.g. Monterrey, N.L."
              value={form.ciudad}
              onChange={e => { setForm(p => ({ ...p, ciudad: e.target.value })); setErrors(p => ({ ...p, ciudad: undefined })) }}
            />
            {errors.ciudad && <p className="text-error text-xs mt-1">{errors.ciudad}</p>}
          </div>
        </div>

        {/* Industria */}
        <div>
          <label className="label">Industry</label>
          <select
            className="input"
            value={form.industria}
            onChange={e => setForm(p => ({ ...p, industria: e.target.value }))}
          >
            <option value="">Select an industry</option>
            {INDUSTRIAS.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        {/* Módulos habilitados */}
        <div>
          <label className="label">Enabled modules <span className="text-error">*</span></label>
          <div className="flex flex-wrap gap-2 mt-1">
            {ALL_MODULE_IDS.map(mod => (
              <button
                key={mod}
                type="button"
                onClick={() => toggleModulo(mod)}
                className={`px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                  form.modulos_habilitados.includes(mod)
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

        {/* Color primario */}
        <div>
          <label className="label">Primary color (optional)</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.color_primario}
              onChange={e => setForm(p => ({ ...p, color_primario: e.target.value }))}
              className="w-10 h-10 rounded-md border border-border cursor-pointer bg-bg-tertiary"
            />
            <span className="text-text-muted text-xs font-mono">{form.color_primario}</span>
          </div>
        </div>

        {/* Logos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <DropZone
            label="Logo — dark theme"
            onFile={file => setForm(p => ({ ...p, logo_dark: file }))}
          />
          <DropZone
            label="Logo — light theme"
            onFile={file => setForm(p => ({ ...p, logo_light: file }))}
          />
        </div>

        {/* Estado toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setForm(p => ({ ...p, estado: p.estado === 'activa' ? 'inactiva' : 'activa' }))}
            className="text-accent"
            aria-label="Toggle status"
          >
            {form.estado === 'activa'
              ? <ToggleRight size={28} className="text-success" />
              : <ToggleLeft size={28} className="text-text-muted" />
            }
          </button>
          <div>
            <p className="text-text-primary text-sm font-medium">
              Status: {form.estado === 'activa' ? 'Active' : 'Inactive'}
            </p>
            <p className="text-text-muted text-xs">
              {form.estado === 'activa'
                ? 'Users from this company will be able to sign in.'
                : 'Users from this company will not be able to access the platform.'}
            </p>
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3 pt-2 border-t border-border">
          <button type="button" onClick={() => navigate('/admin/empresas')} className="btn-secondary" disabled={saving}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Save size={15} />
            }
            Create company
          </button>
        </div>
      </form>
    </div>
  )
}
