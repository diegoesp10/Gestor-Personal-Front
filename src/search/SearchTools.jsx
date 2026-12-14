import React, {useState} from 'react'
import {ActiveSearch} from './ActiveSearch.jsx'
import {DateRange, DateRangeButton} from './DateRange.jsx'
import {SearchBox} from './SearchBox.jsx'

/**
 * Parte de arriba de una tabla: título, buscador y fechas. `search` es lo que devuelve `useTableSearch`,
 * `options` los tipos que propone el buscador y `children`, otros controles.
 */
export function SearchTools({title, search, options, children}) {
  const [open, setOpen] = useState(false)
  return <>
    <div className="flex flex-wrap justify-between gap-3 items-center p-5 sm:px-6">
      {title}
      <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
        <SearchBox value={search.query} onChange={search.setQuery} options={options}/>
        <DateRangeButton open={open} onToggle={() => setOpen(!open)}/>
        {children}
      </div>
    </div>
    {(open || search.range.from || search.range.to) && <DateRange value={search.range} error={search.rangeError} onChange={search.setRange}/>}
    <ActiveSearch value={search.query} onChange={search.setQuery} options={options}/>
  </>
}
