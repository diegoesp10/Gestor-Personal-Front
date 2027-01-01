import React, {useId, useRef, useState} from 'react'
import {SlidersHorizontal} from 'lucide-react'
import {ActiveSearch, queryChips} from './ActiveSearch.jsx'
import {FilterPanel} from './FilterPanel.jsx'
import {amountsLabel, datesLabel, NO_AMOUNTS, NO_PICKS, pickedOptions, togglePick} from './filters.js'
import {NO_RANGE} from './search.js'
import {SearchBox} from './SearchBox.jsx'

const foundLabel = count => !count ? 'Sin resultados' : count === 1 ? 'Ver 1 movimiento' : `Ver ${count.toLocaleString('es-ES')} movimientos`

/**
 * Parte de arriba de una tabla: título, buscador y filtros, con lo que se está buscando en etiquetas. `search` es lo que devuelve `useTableSearch`,
 * `options` los tipos que propone el buscador, `fields` los campos de opciones de los filtros y `count`, cuántos movimientos se han encontrado.
 * Lo elegido en `fields` lo guarda `search`, salvo que la tabla lo lleve aparte con `picked` y `onPick`. `children` son otros controles.
 */
export function SearchTools({title, search, options, fields = [], picked = search.picked, onPick = search.setPicked, count, children}) {
  const panel = useId()
  const toolbar = useRef(null)
  const [open, setOpen] = useState(false)
  const {range, amounts} = search
  // Unas fechas o unos importes que no valen no se buscan: tampoco salen.
  const byDate = (range.from || range.to) && !search.rangeError, byAmount = (amounts.min || amounts.max) && !search.amountError
  const filters = [
    ...(byDate ? [{key: 'dates', label: datesLabel(range), onRemove: () => search.setRange(NO_RANGE)}] : []),
    ...(byAmount ? [{key: 'amounts', label: amountsLabel(amounts), onRemove: () => search.setAmounts(NO_AMOUNTS)}] : []),
    ...pickedOptions(fields, picked).map(({field, option: {value, label, Icon, color}}) =>
      ({key: field.key + value, label, Icon, color, onRemove: () => onPick(togglePick(picked, field, value))})),
  ]

  function clear() {
    search.setRange(NO_RANGE)
    search.setAmounts(NO_AMOUNTS)
    onPick(NO_PICKS)
  }

  function showFound() {
    setOpen(false)
    // Los filtros abiertos dejan la tabla muy abajo: al cerrarlos, sube a la vista.
    requestAnimationFrame(() => toolbar.current?.scrollIntoView({behavior: 'smooth', block: 'start'}))
  }

  return <>
    <div ref={toolbar} className="flex flex-wrap justify-between gap-3 items-center p-5 sm:px-6 scroll-mt-5">
      {title}
      <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
        <SearchBox value={search.query} onChange={search.setQuery} options={options}/>
        <button className={'btn ' + (filters.length ? 'is-active' : '')} aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
          <SlidersHorizontal/>Filtros{filters.length > 0 && <span className="filter-count">{filters.length}</span>}
        </button>
        {children}
      </div>
    </div>
    {open && <FilterPanel id={panel} active={filters.length} found={foundLabel(count)} {...{search, fields, picked, onPick}} onClear={clear} onClose={showFound}/>}
    <ActiveSearch chips={[...queryChips(search.query, options, search.setQuery), ...filters]} onClear={() => { clear(); search.setQuery('') }}/>
  </>
}
