import { useEffect, useState } from 'react'
import { Loader2, Info } from 'lucide-react'
import IntegracionCard from '../../components/marketing/IntegracionCard'
import { useAuth } from '../../context/AuthContext'
import { getIntegraciones } from '../../lib/marketingStorage'

const PLATAFORMAS_ORDEN = ['whatsapp', 'youtube', 'linkedin', 'instagram', 'facebook', 'n8n']

export default function Integraciones() {
  const { session } = useAuth()
  const [integraciones, setIntegraciones] = useState([])
  const [cargando, setCargando] = useState(true)

  const empresa_id = session?.empresa_id

  const cargar = () => {
    if (!empresa_id) { setCargando(false); return }
    getIntegraciones(empresa_id)
      .then(setIntegraciones)
      .finally(() => setCargando(false))
  }

  useEffect(cargar, [empresa_id])

  const getIntegracion = (plat) =>
    integraciones.find(i => i.plataforma === plat) ?? null

  if (!empresa_id) {
    return (
      <div className="p-6">
        <div className="card text-center py-12">
          <p className="text-text-primary font-semibold mb-1">Sin empresa asignada</p>
          <p className="text-text-muted text-sm">
            Necesitas una empresa asociada para configurar integraciones.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-text-primary mb-0.5">Integraciones</h2>
        <p className="text-text-muted text-sm">
          Conecta tus plataformas de redes sociales y el flujo de automatizacion con n8n.
        </p>
      </div>

      {/* Banner de info sobre n8n */}
      <div className="mb-6 p-4 rounded-lg bg-info/10 border border-info/30 flex gap-3">
        <Info size={16} className="text-info shrink-0 mt-0.5" />
        <div className="text-sm text-text-secondary space-y-1">
          <p className="font-medium text-info">Como funciona la publicacion automatizada</p>
          <p>
            Las credenciales que guardas aqui son enviadas de forma segura a tu instancia de n8n
            al momento de publicar. n8n se encarga de subir los archivos a cada plataforma.
            Los tokens nunca son expuestos en el frontend despues de guardarse.
          </p>
        </div>
      </div>

      {cargando ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-accent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PLATAFORMAS_ORDEN.map(plat => (
            <IntegracionCard
              key={plat}
              plataforma={plat}
              integracion={getIntegracion(plat)}
              empresa_id={empresa_id}
              onActualizada={cargar}
            />
          ))}
        </div>
      )}

      {/* Instrucciones detalladas de n8n */}
      <div className="mt-8 card">
        <h3 className="text-text-primary font-semibold text-sm mb-3">
          Instrucciones para conectar n8n
        </h3>
        <ol className="space-y-2 text-sm text-text-secondary list-decimal list-inside">
          <li>En tu instancia de n8n, crea un nuevo workflow</li>
          <li>Agrega un nodo "Webhook" como trigger y copia la URL que te genera</li>
          <li>Pega esa URL en la card de n8n arriba y guarda</li>
          <li>Conecta los nodos de YouTube, LinkedIn, Instagram y Facebook con las credenciales de cada plataforma</li>
          <li>
            El payload que recibes en n8n tiene este formato:
            <pre className="mt-2 p-3 rounded-md bg-bg-tertiary text-text-muted text-xs font-mono overflow-x-auto">
{`{
  "pieza_id": "uuid",
  "campana_id": "uuid",
  "empresa_id": "uuid",
  "tipo": "LQDedu",
  "titulo": "...",
  "caption": "...",
  "archivo_url": "https://...",
  "plataformas": ["youtube", "linkedin"],
  "fecha_publicacion": "2025-01-17T11:00:00Z",
  "credenciales": {
    "youtube": { "access_token": "..." },
    "linkedin": { "access_token": "..." }
  }
}`}
            </pre>
          </li>
        </ol>
      </div>
    </div>
  )
}
