import './AILoader.css'

/**
 * AILoader — un orbe que gira con glow inset multi-color (púrpura → rosa → azul).
 * Versión sin texto "Generating", solo el círculo luminoso.
 * Estilos en `AILoader.css` (keyframes box-shadow inset).
 */
export default function AILoader() {
  return (
    <div className="ai-loader-wrapper" role="status" aria-label="Cargando">
      <div className="ai-loader" />
    </div>
  )
}
