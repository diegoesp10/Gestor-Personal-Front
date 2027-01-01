import React, {useRef, useState} from 'react'
import * as Popover from '@radix-ui/react-popover'
import {Calendar} from '../components/Calendar.jsx'
import {today} from '../latest/latest.js'
import {DateField} from './DateField.jsx'
import {datePresets, FROM, pickDay, sameRange, TO} from './dates.js'
import {RangeField} from './RangeField.jsx'
import {NO_RANGE} from './search.js'

/** Fechas entre las que se busca, las dos incluidas: en un calendario, escritas o con uno de los periodos habituales. Cualquiera puede quedar vacía. */
export function DateRange({value, error, onChange}) {
  // Campo que se está eligiendo en el calendario. Sin ninguno está cerrado.
  const [field, setField] = useState(null)
  const [month, setMonth] = useState(today)
  const row = useRef(null), calendar = useRef(null), inputs = useRef({})
  const close = () => setField(null)

  function open(key) {
    setField(key)
    setMonth(value[key] || value.from || value.to || today())
  }

  function pick(date) {
    const {range, next} = pickDay(value, field, date)
    onChange(range)
    setField(next)
    inputs.current[next ?? field].focus()
  }

  function type(key, date) {
    onChange({...value, [key]: date})
    setField(key)
    if (date) setMonth(date)
  }

  function enter(key) {
    open(key)
    // Cuando ya se ha pintado: al día elegido o, si no hay, al de hoy.
    requestAnimationFrame(() => calendar.current?.querySelector('.rdp-day_button[tabindex="0"]')?.focus())
  }

  const presets = datePresets().map(({label, range}) => {
    const active = sameRange(range, value)
    return {label, active, onPick: () => onChange(active ? NO_RANGE : range)}
  })

  return (
    <Popover.Root open={!!field} onOpenChange={open => { if (!open) close() }}>
      <RangeField label="Fechas" keys={[FROM, TO]} {...{row, error, presets}}>
        {(key, label) => <DateField ref={input => { inputs.current[key] = input }} label={label} value={value[key]} active={field === key}
          onChange={date => type(key, date)} onOpen={() => open(key)} onEnter={() => enter(key)} onDone={close}/>}
      </RangeField>
      <Popover.Anchor virtualRef={row}/>
      <Popover.Portal>
        {/* El foco sigue en el campo, para poder escribir, y pulsar el otro campo no cierra el calendario. */}
        <Popover.Content ref={calendar} className="date-popover" aria-label="Calendario" align="start" sideOffset={8} collisionPadding={12}
          onOpenAutoFocus={e => e.preventDefault()} onCloseAutoFocus={e => e.preventDefault()}
          onInteractOutside={e => { if (row.current.contains(e.target)) e.preventDefault() }}>
          <p className="muted mb-1" aria-live="polite">{field === TO ? 'Elige hasta qué día' : 'Elige desde qué día'}</p>
          <Calendar from={value.from} to={value.to} month={month} onMonth={setMonth} onPick={pick}/>
          <div className="flex justify-between gap-2 mt-2 pt-3 border-t border-line">
            <button type="button" className="btn" disabled={!value.from && !value.to} onClick={() => { onChange(NO_RANGE); setField(FROM) }}>Borrar</button>
            <button type="button" className="primary" onClick={close}>Listo</button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
