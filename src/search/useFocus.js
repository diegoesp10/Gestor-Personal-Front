import {useEffect} from 'react'
import {conceptQuery} from './search.js'

/** Id de la tabla de movimientos de una página. Solo hay una a la vez. */
export const LEDGER = 'ledger'
const SETTLE_MS = 3000

/** Marca de una fila si es la del movimiento `focused`: el recién guardado o el que se ha abierto desde otra parte. */
export const markOf = (id, focused) => id !== focused?.id ? '' : focused.opened ? 'is-opened' : 'is-saved'

/**
 * Lleva la vista a un elemento y la mantiene en él mientras lo de encima termina de cargar y lo desplaza.
 * Deja de hacerlo en cuanto el usuario toca la página. Devuelve la función que lo para.
 */
function holdInView(selector, block) {
  const listeners = new AbortController()
  // Al empezar a observar ya avisa una vez: ese es el primer desplazamiento.
  const observer = new ResizeObserver(() => document.querySelector(selector)?.scrollIntoView({behavior: 'smooth', block}))
  const timer = setTimeout(stop, SETTLE_MS)
  function stop() {
    clearTimeout(timer)
    observer.disconnect()
    listeners.abort()
  }
  observer.observe(document.querySelector('main'))
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(type, stop, {signal: listeners.signal, passive: true})
  return stop
}

/** Deja a la vista la fila del movimiento abierto cuando `useSearch` ya la ha encontrado. */
export function useOpenedRow(focused) {
  useEffect(() => {
    if (focused?.opened) return holdInView('.is-opened', 'center')
  }, [focused])
}

/**
 * Enseña en una tabla lo que se ha pulsado en otra parte: `focus` es un movimiento, {id, date, opened}, o varios, {concept?, range?, opened}.
 * Quita la búsqueda que hubiera, que podría esconderlo, o la cambia por el concepto o por unas fechas. Sin `opened` es el recién guardado y no se mueve la página.
 */
export function useFocus({focus, focused, search}) {
  useEffect(() => {
    if (!focus?.opened) return
    search.reset(conceptQuery(focus.concept ?? ''), focus.range)
    if (!focus.id) return holdInView('#' + LEDGER, 'start')
  }, [focus])
  useOpenedRow(focused)
}
