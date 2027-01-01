import {useSyncExternalStore} from 'react'

// Aviso de instalar del navegador. Llega una sola vez y puede hacerlo antes que la pantalla que lo usa. Safari no lo tiene.
let prompt = null
const listeners = new Set()
const setPrompt = next => {
  prompt = next
  listeners.forEach(listener => listener())
}

/** Guarda el aviso de instalar para lanzarlo desde un botón propio. */
export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    setPrompt(event)
  })
  window.addEventListener('appinstalled', () => setPrompt(null))
}

const subscribe = listener => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Función que instala la app, o null si el navegador no lo ofrece. */
export function useInstall() {
  const event = useSyncExternalStore(subscribe, () => prompt)
  return event && (async () => {
    // Solo se puede usar una vez, se acepte o no.
    setPrompt(null)
    await event.prompt()
  })
}
