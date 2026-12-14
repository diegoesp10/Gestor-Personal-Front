import React from 'react'
import {ChevronLeft, ChevronRight} from 'lucide-react'
import {PAGE_SIZES} from '../search/usePageSize.js'
import {Select} from './Select.jsx'

const sizeGroups = [{options: PAGE_SIZES.map(n => ({value: String(n), label: String(n)}))}]

/** Cambio de página de una tabla. `page` empieza en cero. Con `onSize` también se elige cuántos registros caben en cada una. */
export function Pager({page, pages, onChange, size, onSize}) {
  return (
    <div className="flex items-center gap-2">
      {onSize && <>
        <span className="muted max-sm:hidden">Por página</span>
        <Select label="Registros por página" className="w-23 shrink-0 mr-1 tabular-nums" value={String(size)} groups={sizeGroups} onChange={n => onSize(Number(n))}/>
      </>}
      <button aria-label="Anterior" className="btn" disabled={page === 0} onClick={() => onChange(page - 1)}><ChevronLeft/></button>
      <small className="whitespace-nowrap">{page + 1} / {pages}</small>
      <button aria-label="Siguiente" className="btn" disabled={page + 1 >= pages} onClick={() => onChange(page + 1)}><ChevronRight/></button>
    </div>
  )
}
