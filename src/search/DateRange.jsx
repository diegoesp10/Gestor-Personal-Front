import React from 'react'
import {CalendarSearch} from 'lucide-react'
import {MAX_DATE, MIN_DATE, NO_RANGE} from './search.js'

/** Botón que enseña u oculta las fechas de búsqueda. */
export function DateRangeButton({open, onToggle}) {
  return <button className="btn" aria-expanded={open} title="Buscar entre fechas" onClick={onToggle}><CalendarSearch/>Fechas</button>
}

/** Fechas entre las que se busca, las dos incluidas. Cualquiera puede quedar vacía. */
export function DateRange({value, error, onChange}) {
  const field = (key, label) => (
    <label className="flex items-center gap-2 max-sm:flex-1 max-sm:flex-col max-sm:items-start max-sm:gap-1 min-w-0">
      <span className="muted">{label}</span>
      <input type="date" className="field max-sm:w-full max-sm:px-3! mt-0!" min={MIN_DATE} max={MAX_DATE} value={value[key]} onChange={e => onChange({...value, [key]: e.target.value})}/>
    </label>
  )
  return (
    <div className="px-5 sm:px-6 pb-4 -mt-1">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {field('from', 'Desde')}
        {field('to', 'Hasta')}
        {(value.from || value.to) && <button className="text-[13px] font-semibold text-accent-deep" onClick={() => onChange(NO_RANGE)}>Quitar fechas</button>}
      </div>
      {error && <p role="alert" className="text-red-700 text-xs mt-2">{error}</p>}
    </div>
  )
}
