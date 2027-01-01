import {useState} from 'react'
import {amountCriteria, amountError, NO_AMOUNTS, NO_PICKS} from './filters.js'
import {DEFAULT_SORT, NO_RANGE, nextSort, rangeError, searchPeriod} from './search.js'
import {usePageSize} from './usePageSize.js'
import {useDebounced} from './useSearch.js'

/**
 * Lo que el usuario elige en una tabla: texto, fechas, importes, opciones de los filtros, orden y registros por página.
 * `period` es el {year, month} de la página y `criteria`, lo que hay que pedir a la API. Lo elegido en `picked` lo traduce cada tabla.
 */
export function useTableSearch(period = {}) {
  const [query, setQuery] = useState('')
  const [range, setRange] = useState(NO_RANGE)
  const [amounts, setAmounts] = useState(NO_AMOUNTS)
  const [picked, setPicked] = useState(NO_PICKS)
  const [sort, setSort] = useState(DEFAULT_SORT)
  const [pageSize, setPageSize] = usePageSize()
  const settled = useDebounced(query.trim())
  const settledAmounts = useDebounced(amounts)
  // Al vaciar un campo no hay nada que esperar.
  const q = query.trim() && settled
  const between = amounts.min || amounts.max ? settledAmounts : NO_AMOUNTS
  const errors = {range: rangeError(range), amounts: amountError(between)}

  /** Quita la búsqueda y los filtros, o los cambia por otro texto y otras fechas. */
  function reset(text = '', dates = NO_RANGE) {
    setQuery(text)
    setRange(dates)
    setAmounts(NO_AMOUNTS)
    setPicked(NO_PICKS)
  }

  return {
    query, setQuery, range, setRange, rangeError: errors.range, amounts, setAmounts, amountError: errors.amounts, picked, setPicked,
    sort, pageSize, setPageSize, reset,
    sortBy: column => setSort(nextSort(sort, column)),
    searching: [query.trim(), range.from, range.to, amounts.min, amounts.max, ...Object.values(picked).flat()].some(Boolean),
    criteria: {
      q, ...searchPeriod(period, q, errors.range ? NO_RANGE : range), ...amountCriteria(errors.amounts ? NO_AMOUNTS : between),
      sort: sort.by, desc: sort.desc,
    },
  }
}
