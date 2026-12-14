import React from 'react'
import {ArrowDown, ArrowUp, ArrowUpDown} from 'lucide-react'

/** Cabecera que ordena la tabla por su columna. `sort` es {by, desc}. */
export function SortHeader({column, sort, onSort, className = '', children}) {
  const active = sort.by === column
  const Icon = !active ? ArrowUpDown : sort.desc ? ArrowDown : ArrowUp
  return (
    <th className={className} aria-sort={!active ? 'none' : sort.desc ? 'descending' : 'ascending'}>
      <button className={'sort-header' + (active ? ' is-active' : '')} title="Ordenar por esta columna" onClick={() => onSort(column)}>
        <span>{children}</span><Icon/>
      </button>
    </th>
  )
}
