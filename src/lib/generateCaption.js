/**
 * Genera una caption para una pieza de contenido.
 * - Imagen local  → Claude Vision analiza el contenido visual real
 * - Video Drive   → Claude genera con nombre de archivo + contexto
 * - Sin archivo   → Claude genera con tipo + tema + brief
 */
import { claude } from './claude'

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const CAPTION_INSTRUCTIONS = `Crea una caption para redes sociales en español.
Max 3 párrafos cortos, emojis relevantes, 3-5 hashtags al final.
Responde SOLO con la caption, sin explicaciones.`

export async function generateCaption({ archivoLocal, driveRef, tipo, plats, tema, brief }) {
  const ctx = [
    tipo              && `Tipo: ${tipo}`,
    plats?.length     && `Plataformas: ${plats.join(', ')}`,
    tema              && `Tema: ${tema}`,
    brief             && `Brief: ${brief}`,
  ].filter(Boolean).join('\n')

  // Imagen local → visión real con Claude
  if (archivoLocal && archivoLocal.type.startsWith('image/')) {
    const base64    = await fileToBase64(archivoLocal)
    const mimeType  = archivoLocal.type

    return claude(
      [{
        role: 'user',
        content: [
          {
            type:   'image',
            source: { type: 'base64', media_type: mimeType, data: base64 },
          },
          {
            type: 'text',
            text: `Analiza esta imagen y ${CAPTION_INSTRUCTIONS}\n\nContexto:\n${ctx}`,
          },
        ],
      }],
      { max_tokens: 350 },
    )
  }

  // Video Drive o sin archivo → solo contexto
  const fileName = driveRef?.name ?? null
  return claude(
    [{
      role: 'user',
      content: `${CAPTION_INSTRUCTIONS}\n\nContexto:\n${fileName ? `Archivo: "${fileName}"\n` : ''}${ctx}`,
    }],
    { max_tokens: 350 },
  )
}
