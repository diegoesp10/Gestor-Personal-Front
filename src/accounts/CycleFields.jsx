import React from 'react'
import {longDate, longRange} from '../finance.js'
import {today} from '../latest/latest.js'
import {cycleDays, isCredit, periodOf, periodsSince} from './cards.js'

function DayField({label, value, onChange}) {
  return (
    <label className="min-w-0">{label}
      <select className="field" value={value} onChange={e => onChange(Number(e.target.value))}>
        {cycleDays.map(({value, label}) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  )
}

/** Hasta qué día se acumula lo pagado con una tarjeta de crédito y qué día se cobra, con lo que eso supone ahora. `cycle` es {closingDay, chargeDay}. */
export function CycleFields({card, cycle, onChange}) {
  const now = today()
  const changed = isCredit(card) && (cycle.closingDay !== card.closingDay || cycle.chargeDay !== card.chargeDay)
  const from = card.openFrom ?? periodOf(now, cycle).from
  return (
    <fieldset className="mt-4">
      <legend className="sr-only">Periodo de cobro</legend>
      <div className="grid grid-cols-2 gap-3">
        <DayField label="Se acumula hasta" value={cycle.closingDay} onChange={closingDay => onChange({...cycle, closingDay})}/>
        <DayField label="Se cobra" value={cycle.chargeDay} onChange={chargeDay => onChange({...cycle, chargeDay})}/>
      </div>
      <div className="muted mt-2 grid gap-1" aria-live="polite">
        {periodsSince(from, cycle, now).map(period => (
          <p key={period.from}>Lo gastado {longRange(period.from, period.to)} {period.date > now ? `se cobra el ${longDate(period.date)}.` : `se cobró el ${longDate(period.date)}: se descuenta ya del saldo.`}</p>
        ))}
        {changed && <p>El cambio vale desde el {longDate(from)}. Los cobros anteriores se quedan como están.</p>}
      </div>
    </fieldset>
  )
}
