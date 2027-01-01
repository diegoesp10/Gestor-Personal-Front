import React, {useState} from 'react'
import {CalendarDays} from 'lucide-react'
import {formatDate} from '../finance.js'
import {parseDate} from './dates.js'

/**
 * Campo de una fecha. Al pulsarlo se selecciona y abre el calendario, con `onOpen`; también se puede escribir en él, y solo cambia cuando la fecha
 * está completa. `onEnter` pasa el foco al calendario y `onDone` lo cierra.
 */
export function DateField({ref, label, value, active, onChange, onOpen, onEnter, onDone}) {
  // Lo que se está escribiendo. Al salir vuelve a verse la fecha.
  const [draft, setDraft] = useState(null)

  function type(text) {
    setDraft(text)
    const date = text.trim() ? parseDate(text) : ''
    if (date !== null) onChange(date)
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown') onEnter()
    else if (event.key === 'Enter') onDone()
    else return
    event.preventDefault()
  }

  // Sin teclado en pantalla: en el móvil taparía el calendario.
  return (
    <label className="filter-input relative">{label}
      <input ref={ref} className={'field cursor-pointer sm:pr-9! ' + (active ? 'is-open' : '')} inputMode="none" autoComplete="off" maxLength={10} placeholder="dd/mm/aaaa"
        aria-haspopup="dialog" aria-expanded={active} value={draft ?? (value && formatDate(value))} onKeyDown={onKeyDown}
        onClick={e => { e.currentTarget.select(); onOpen() }} onChange={e => type(e.target.value)} onBlur={() => setDraft(null)}/>
      {/* En el móvil no cabe junto a la fecha entera. */}
      <span className="max-sm:hidden absolute right-3 bottom-0 h-[42px] flex items-center text-faint pointer-events-none"><CalendarDays/></span>
    </label>
  )
}
