/**
 * Hook para abrir el Google Drive Picker y seleccionar videos.
 * Requiere: VITE_GOOGLE_CLIENT_ID y VITE_GOOGLE_API_KEY en .env.local
 *
 * Setup en Google Cloud Console:
 *  1. Crear proyecto → APIs & Services → Enable APIs:
 *     - Google Drive API
 *     - Google Picker API
 *  2. Credentials → Create Credentials → OAuth 2.0 Client ID (Web application)
 *     Authorized JS origins: http://localhost:5173  y  https://tu-dominio.com
 *  3. Credentials → Create Credentials → API Key
 *     (restringir a Picker API opcionalmente)
 */

import { useCallback, useRef } from 'react'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const API_KEY   = import.meta.env.VITE_GOOGLE_API_KEY

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
    const s = document.createElement('script')
    s.src    = src
    s.async  = true
    s.onload = resolve
    document.head.appendChild(s)
  })
}

/**
 * Retorna `openPicker(onPicked)`.
 * onPicked({ id, name, mimeType, url, driveUrl }) se llama cuando el usuario elige un archivo.
 */
export function useDrivePicker() {
  const tokenRef = useRef(null) // guarda el access_token para reusar

  const openPicker = useCallback(async (onPicked) => {
    if (!CLIENT_ID || !API_KEY) {
      alert('Configura VITE_GOOGLE_CLIENT_ID y VITE_GOOGLE_API_KEY en .env.local')
      return
    }

    // Cargar los scripts de Google si todavía no están
    await Promise.all([
      loadScript('https://apis.google.com/js/api.js'),
      loadScript('https://accounts.google.com/gsi/client'),
    ])

    // Inicializar gapi.picker
    await new Promise((resolve) => window.gapi.load('picker', resolve))

    const showPicker = (accessToken) => {
      const videoView = new window.google.picker.DocsView()
      videoView.setMimeTypes('video/mp4,video/quicktime,video/webm,video/x-msvideo,video/*')
      videoView.setMode(window.google.picker.DocsViewMode.LIST)

      const picker = new window.google.picker.PickerBuilder()
        .addView(videoView)
        .setOAuthToken(accessToken)
        .setDeveloperKey(API_KEY)
        .setTitle('Selecciona el video Longform')
        .setCallback((data) => {
          if (data.action === window.google.picker.Action.PICKED) {
            const doc = data.docs[0]
            onPicked({
              id:       doc.id,
              name:     doc.name,
              mimeType: doc.mimeType,
              url:      doc.url,                                   // vista web de Drive
              driveUrl: `https://drive.google.com/file/d/${doc.id}/view`,
            })
          }
        })
        .build()

      picker.setVisible(true)
    }

    // Si ya tenemos token vigente, usarlo directamente
    if (tokenRef.current) {
      showPicker(tokenRef.current)
      return
    }

    // Solicitar acceso OAuth
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/drive.readonly',
      callback: (tokenResponse) => {
        if (tokenResponse?.access_token) {
          tokenRef.current = tokenResponse.access_token
          // El token expira en ~1 hora; limpiarlo para forzar re-auth en la próxima sesión
          setTimeout(() => { tokenRef.current = null }, 55 * 60 * 1000)
          showPicker(tokenResponse.access_token)
        }
      },
    })

    tokenClient.requestAccessToken({ prompt: '' })
  }, [])

  return openPicker
}
