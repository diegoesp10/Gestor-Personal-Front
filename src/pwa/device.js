/** Un iPhone o un iPad. Los iPad dicen ser un Mac, pero ningún Mac tiene pantalla táctil. */
export const isIos = ({userAgent, maxTouchPoints} = navigator) =>
  /iPhone|iPad|iPod/.test(userAgent) || (userAgent.includes('Macintosh') && maxTouchPoints > 1)

/** Nombre para reconocer este dispositivo en una lista. Nada que identifique a la persona. */
export function deviceName(device = navigator) {
  const {userAgent} = device
  if (isIos(device)) return /iPhone|iPod/.test(userAgent) ? 'iPhone' : 'iPad'
  if (userAgent.includes('Android')) return 'Móvil Android'
  if (userAgent.includes('Macintosh')) return 'Mac'
  if (userAgent.includes('Windows')) return 'Ordenador con Windows'
  return 'Ordenador'
}

/** Abierta como app, desde la pantalla de inicio o el escritorio, y no en una pestaña del navegador. */
export const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
