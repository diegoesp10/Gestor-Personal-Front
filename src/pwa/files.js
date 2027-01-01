import {isInstalled, isIos} from './device.js'

/**
 * En una app instalada en un iPhone, un archivo se abre encima de la app, sin botón para volver, y una descarga puede dejarla bloqueada.
 * Ahí se usa la hoja de compartir, desde la que se ve, se guarda o se envía.
 */
export const opensInShareSheet = () => isInstalled() && isIos() && !!navigator.canShare

/** Abre la hoja de compartir con un archivo. Devuelve false si iOS pide otra pulsación, porque el archivo ha tardado en llegar. */
export async function shareFile(file) {
  try {
    await navigator.share({files: [file]})
  } catch (error) {
    if (error.name === 'NotAllowedError') return false
    // Cerrar la hoja sin elegir nada no es un error.
    if (error.name !== 'AbortError') throw error
  }
  return true
}

/** Guarda un archivo creado en el navegador. Devuelve false si hay que volver a pulsar. */
export async function saveFile(file) {
  if (opensInShareSheet()) return shareFile(file)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  return true
}
