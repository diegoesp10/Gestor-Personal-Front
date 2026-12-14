import {useState} from 'react'
import {DEFAULT_SORT, NO_RANGE, nextSort, rangeError, searchPeriod} from './search.js'
import {usePageSize} from './usePageSize.js'
import {useDebounced} from './useSearch.js'

/**
 * Lo que el usuario elige en una tabla: texto, fechas, orden y registros por página.
 * `period` es el {year, month} de la página y `criteria`, lo que hay que pedir a la API.
 */
export function useTableSearch(period = {}) {
  const [query, setQuery] = useState('')
  const [range, setRange] = useState(NO_RANGE)
  const [sort, setSort] = useState(DEFAULT_SORT)
  const [pageSize, setPageSize] = usePageSize()
  const q = useDebounced(query.trim())
  const error = rangeError(range)

  function clear() {
    setQuery('')
    setRange(NO_RANGE)
  }

  return {
    query, setQuery, range, setRange, rangeError: error, sort, pageSize, setPageSize, clear,
    sortBy: column => setSort(nextSort(sort, column)),
    searching: query.trim() !== '' || range.from !== '' || range.to !== '',
    criteria: {q, ...searchPeriod(period, q, error ? NO_RANGE : range), sort: sort.by, desc: sort.desc},
  }
}
