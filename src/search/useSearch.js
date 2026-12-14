import {useEffect, useRef, useState} from 'react'
import {api, ApiError, isSignedOut} from '../api.js'
import {searchParams} from './search.js'

const EMPTY = {items: [], page: 0, pages: 1, count: 0, cents: 0}

/**
 * Página de una búsqueda del servidor. Cambiar `criteria` vuelve a la primera y cancela la petición anterior.
 * `version` cambia cuando se recargan los datos. `saved` es el último movimiento guardado, {id}: salta a su página.
 */
export function useSearch(path, criteria, {version, saved, onSignedOut}) {
  const key = `${path}?${searchParams(criteria)}`
  const [cursor, setCursor] = useState({key, page: 0})
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const loaded = useRef({})
  const revealed = useRef(null)
  const page = cursor.key === key ? cursor.page : 0

  useEffect(() => {
    const around = saved && saved !== revealed.current ? saved.id : null
    const last = loaded.current
    if (!around && last.key === key && last.page === page && last.version === version) return
    const controller = new AbortController()
    async function load() {
      try {
        const found = await api(`${key}&page=${page}${around ? '&around=' + around : ''}`, 'GET', undefined, controller.signal)
        if (controller.signal.aborted) return
        if (around) revealed.current = saved
        loaded.current = {key, page: found.page, version}
        setCursor({key, page: found.page})
        setResult(found)
        setError('')
      } catch (e) {
        if (controller.signal.aborted) return
        if (isSignedOut(e)) return onSignedOut()
        setError(e instanceof ApiError && e.status === 400 ? e.message : 'No se pudieron cargar los movimientos. Pulsa actualizar para intentarlo de nuevo.')
      }
    }
    load()
    return () => controller.abort()
  }, [key, page, version, saved])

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
