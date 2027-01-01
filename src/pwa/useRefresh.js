import {useEffect, useRef} from 'react'

const STALE_MS = 5 * 60_000

/**
 * Vuelve a pedir los datos al regresar a la app tras un rato. Una app instalada sigue abierta en segundo plano durante días
 * y no tiene botón de recargar, así que enseñaría lo que había antes de los cambios hechos en otro dispositivo.
 */
export function useRefresh(load) {
  const latest = useRef(load)
  useEffect(() => { latest.current = load })

  useEffect(() => {
    let hiddenAt = null
    const onChange = () => {
      if (document.hidden) hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > STALE_MS) latest.current()
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])
}
