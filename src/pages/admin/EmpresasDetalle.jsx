import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, ToggleLeft, ToggleRight, Users } from 'lucide-react'
import { getEmpresaById, updateEmpresa, uploadLogoEmpresa, getPerfilesByEmpresa } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import { MODULE_LABELS } from '../../data/mockData'
import DropZone from '../../components/ui/DropZone'
import Badge from '../../components/ui/Badge'
import Stepper from '../../components/ui/Stepper'
import EmptyState from '../../components/ui/EmptyState'

const TABS = ['General', 'Identidad / Logos', 'Perfiles']
const TODOS_LOS_MODULOS = ['FIN', 'MKT', 'DO', 'LGL']

const INDUSTRIAS = [
  'Consultoría', 'Construcción', 'Farmacéutica', 'Manufactura',
  'Servicios Financieros', 'Tecnología', 'Transporte y Logística',
  'Retail', 'Educación', 'Salud', 'Otro',
]

export default function EmpresasDetalle() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const toast    = useToast()

  const [empresa, setEmpresa]               = useState(null)
  const [perfilesEmpresa, setPerfilesEmpresa] = useState([])
  const [loading, setLoading]               = useState(true)
  const [saving, setSaving]                 = useState(false)
  const [tab, setTab]                       = useState(0)
  const [form, setForm]                     = useState(null)
  const [errors, setErrors]                 = useState({})

  useEffect(() => {
    Promise.all([getEmpresaById(id), getPerfilesByEmpresa(id)]).then(([e, p]) => {
      setEmpresa(e)
      setPerfilesEmpresa(p)
      if (e) {
        setForm({
          nombre:              e.nombre              ?? '',
          ciudad:              e.ciudad              ?? '',
          industria:           e.industria           ?? '',
          modulos_habilitados: e.modulos_habilitados ?? [],
          color_primario:      e.color_primario      ?? '#6366f1',
          logo_dark:           null,
          logo_light:          null,
          estado:              e.estado              ?? 'activa',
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

  if (!empresa || !form) {
    return (
      <div className="p-6">
        <p className="text-text-muted text-sm">Empresa no encontrada.</p>
        <button onClick={() => navigate('/admin/empresas')} className="btn-secondary mt-4">
          Volver a la lista
        </button>
      </div>
    )
  }

  const toggleModulo = (mod) => {
    setForm(prev => ({
      ...prev,
      modulos_habilitados: prev.modulos_habilitados.includes(mod)
        ? prev.modulos_habilitados.filter(m => m !== mod)
        : [...prev.modulos_habilitados, mod],
    }))
  }

  const handleSave = async () => {
    const e = {}
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio.'
    if (!form.ciudad.trim()) e.ciudad = 'La ciudad es obligatoria.'
    if (form.modulos_habilitados.length === 0) e.modulos = 'Selecciona al menos un módulo.'
    if (Object.keys(e).length > 0) {
      setErrors(e)
      toast.warning('Corrige los campos marcados.')
      return
    }

    setSaving(true)

    // Subir logos si se seleccionaron archivos nuevos
    let logo_dark_url  = empresa.logo_dark  ?? null
    let logo_light_url = empresa.logo_light ?? null

    if (form.logo_dark instanceof File) {
      const { url } = await uploadLogoEmpresa(id, 'dark', form.logo_dark)
      if (url) logo_dark_url = url
    }
    if (form.logo_light instanceof File) {
      const { url } = await uploadLogoEmpresa(id, 'light', form.logo_light)
      if (url) logo_light_url = url
    }

    const { error } = await updateEmpresa(id, {
      nombre:              form.nombre.trim(),
      ciudad:              form.ciudad.trim(),
      industria:           form.industria || null,
      modulos_habilitados: form.modulos_habilitados,
      color_primario:      form.color_primario,
      logo_dark:           logo_dark_url,
      logo_light:          logo_light_url,
      estado:              form.estado,
    })
    setSaving(false)

    if (error) {
      toast.error('Error al actualizar la empresa.')
      return
    }

    toast.success('Empresa actualizada correctamente')
    navigate('/admin/empresas')
  }

  const TAB_CONTENT = [
    /* Tab 0 — General */
    (
      <div className="space-y-5 max-w-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Nombre <span className="text-error">*</span></label>
            <input
              type="text"
              className={`input ${errors.nombre ? 'border-error' : ''}`}
              value={form.nombre}
              onChange={e => { setForm(p => ({ ...p, nombre: e.target.value })); setErrors(p => ({ ...p, nombre: undefined })) }}
            />
            {errors.nombre && <p className="text-error text-xs mt-1">{errors.nombre}</p>}
          </div>
          <div>
            <label className="label">Ciudad <span className="text-error">*</span></label>
            <input
              type="text"
              className={`input ${errors.ciudad ? 'border-error' : ''}`}
              value={form.ciudad}
              onChange={e => { setForm(p => ({ ...p, ciudad: e.target.value })); setErrors(p => ({ ...p, ciudad: undefined })) }}
            />
            {errors.ciudad && <p className="text-error text-xs mt-1">{errors.ciudad}</p>}
          </div>
        </div>

        <div>
          <label className="label">Industria</label>
          <select className="input" value={form.industria} onChange={e => setForm(p => ({ ...p, industria: e.target.value }))}>
            <option value="">Selecciona una industria</option>
            {INDUSTRIAS.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Módulos habilitados <span className="text-error">*</span></label>
          <div className="flex flex-wrap gap-2 mt-1">
            {TODOS_LOS_MODULOS.map(mod => (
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

        <div>
          <label className="label">Color primario</label>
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

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setForm(p => ({ ...p, estado: p.estado === 'activa' ? 'inactiva' : 'activa' }))}
            className="text-accent"
          >
            {form.estado === 'activa'
              ? <ToggleRight size={28} className="text-success" />
              : <ToggleLeft size={28} className="text-text-muted" />
            }
          </button>
          <p className="text-text-primary text-sm font-medium">
            Estado: {form.estado === 'activa' ? 'Activa' : 'Inactiva'}
          </p>
        </div>
      </div>
    ),

    /* Tab 1 — Identidad / Logos */
    (
      <div className="space-y-5 max-w-md">
        <DropZone
          label="Logo — tema oscuro"
          onFile={file => setForm(p => ({ ...p, logo_dark: file }))}
        />
        <DropZone
          label="Logo — tema claro"
          onFile={file => setForm(p => ({ ...p, logo_light: file }))}
        />
        <p className="text-text-muted text-xs">
          El logo activo se mostrará en el sidebar de los usuarios de esta empresa.
          Formatos: PNG, JPG, SVG — máx. 2 MB.
        </p>
      </div>
    ),

    /* Tab 2 — Perfiles */
    (
      <div className="space-y-4">
        <p className="text-text-secondary text-sm">
          Usuarios registrados en esta empresa.
        </p>
        {perfilesEmpresa.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Sin usuarios vinculados"
            description="Agrega usuarios desde la sección de Usuarios del panel admin."
          />
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-tertiary">
                  <th className="text-left px-5 py-3 text-text-muted font-semibold text-xs uppercase tracking-wide">Nombre</th>
                  <th className="text-left px-4 py-3 text-text-muted font-semibold text-xs uppercase tracking-wide">Email</th>
                  <th className="text-left px-4 py-3 text-text-muted font-semibold text-xs uppercase tracking-wide">Módulos</th>
                  <th className="text-center px-4 py-3 text-text-muted font-semibold text-xs uppercase tracking-wide">Estado</th>
                </tr>
              </thead>
              <tbody>
                {perfilesEmpresa.map(u => (
                  <tr key={u.id} className="border-b border-border last:border-0">
                    <td className="px-5 py-3.5 text-text-primary font-medium">{u.nombre}</td>
                    <td className="px-4 py-3.5 text-text-secondary text-xs">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {(u.modulos_asignados ?? []).map(m => <Badge key={m} label={m} variant="accent" size="sm" />)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <Badge label={u.activo ? 'Activo' : 'Inactivo'} variant={u.activo ? 'success' : 'default'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    ),
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/empresas')}
          className="text-text-muted hover:text-text-primary transition-colors"
          aria-label="Volver"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-text-primary">{empresa.nombre}</h2>
          <p className="text-text-muted text-xs mt-0.5">{empresa.industria ?? '—'} · {empresa.ciudad}</p>
        </div>
      </div>

      <div className="card">
        <Stepper
          steps={TABS}
          currentStep={tab}
          onStepClick={setTab}
          content={<motion.div key={tab}>{TAB_CONTENT[tab]}</motion.div>}
        />
        <div className="mt-8 pt-5 border-t border-border flex justify-end gap-3">
          <button onClick={() => navigate('/admin/empresas')} className="btn-secondary" disabled={saving}>
            Cancelar
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Save size={15} />
            }
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  )
}
