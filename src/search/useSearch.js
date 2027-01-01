import {useEffect, useRef, useState} from 'react'
import {api, ApiError, isSignedOut} from '../api.js'
import {searchParams} from './search.js'

const EMPTY = {items: [], page: 0, pages: 1, count: 0, cents: 0}

/**
 * Página de una búsqueda del servidor. Cambiar `criteria` vuelve a la primera y cancela la petición anterior.
 * `version` cambia cuando se recargan los datos. `focus` es el movimiento guardado o abierto, {id}: salta a su página.
 * Devuelve en `focused` ese mismo objeto mientras se ve la página en la que está.
 */
export function useSearch(path, criteria, {version, focus, onSignedOut}) {
  const key = `${path}?${searchParams(criteria)}`
  const [cursor, setCursor] = useState({key, page: 0})
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const loaded = useRef({})
  const located = useRef(null)
  const page = cursor.key === key ? cursor.page : 0

  useEffect(() => {
    const around = focus?.id && focus !== located.current ? focus.id : null
    const last = loaded.current
    if (!around && last.key === key && last.page === page && last.version === version) return
    const controller = new AbortController()
    async function load() {
      try {
        const found = await api(`${key}&page=${page}${around ? '&around=' + around : ''}`, 'GET', undefined, controller.signal)
        if (controller.signal.aborted) return
        if (around) located.current = focus
        loaded.current = {key, page: found.page, version}
        setCursor({key, page: found.page})
        setResult({...found, focused: around && found.items.some(item => item.id === around) ? focus : null})
        setError('')
      } catch (e) {
        if (controller.signal.aborted) return
        if (isSignedOut(e)) return onSignedOut()
        setError(e instanceof ApiError && e.status === 400 ? e.message : 'No se pudieron cargar los movimientos. Pulsa actualizar para intentarlo de nuevo.')
      }
    }
    load()
    return () => controller.abort()
  }, [key, page, version, focus])

  return {...(result ?? EMPTY), ready: !!result, page, error, goTo: next => setCursor({key, page: next})}
}

/** El valor, cuando deja de cambiar durante `delay` milisegundos. */
export function useDebounced(value, delay = 250) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return settled
}
