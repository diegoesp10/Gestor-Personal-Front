import {useState} from 'react'

/** Registros por página que se pueden elegir. El primero es el de serie. */
export const PAGE_SIZES = [8, 10, 20, 30, 40, 50]
const KEY = 'pageSize'

export function savedPageSize() {
  const saved = Number(localStorage.getItem(KEY))
  return PAGE_SIZES.includes(saved) ? saved : PAGE_SIZES[0]
}

/** Registros por página, comunes a todas las tablas. Se recuerdan en este navegador. */
export function usePageSize() {
  const [size, setSize] = useState(savedPageSize)
  function change(next) {
    setSize(next)
    localStorage.setItem(KEY, next)
  }
  return [size, change]
}
