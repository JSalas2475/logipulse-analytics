/**
 * Helpers para leer/escribir datos de módulos por empresa.
 * Todos los datos de un módulo están bajo la clave: lf_{modulo}_{empresa_id}
 */

// Leer datos de un módulo para la empresa activa en sesión
export const getModuloData = (modulo) => {
  const session = (() => {
    try { return JSON.parse(localStorage.getItem('lf_session') || 'null') } catch { return null }
  })()
  if (!session?.empresa_id) return null
  const key = `lf_${modulo}_${session.empresa_id}`
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

// Guardar datos de un módulo para la empresa activa
export const setModuloData = (modulo, data) => {
  const session = (() => {
    try { return JSON.parse(localStorage.getItem('lf_session') || 'null') } catch { return null }
  })()
  if (!session?.empresa_id) return false
  const key = `lf_${modulo}_${session.empresa_id}`
  localStorage.setItem(key, JSON.stringify(data))
  return true
}

// Leer datos de una empresa específica por id (para el admin)
export const getModuloDataByEmpresa = (modulo, empresa_id) => {
  const key = `lf_${modulo}_${empresa_id}`
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}
