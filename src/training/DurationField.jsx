import React from 'react'

const names = {h: 'horas', min: 'minutos', s: 'segundos'}

/** Tiempo en varios campos, uno por unidad. `value` es {h?, min?, s?} en texto: se rellena con `splitSeconds` y se lee con `joinSeconds`. */
export function DurationField({label, value, onChange, className = ''}) {
  return (
    <div role="group" aria-label={label} className={'flex gap-1.5 ' + className}>
      {Object.entries(value).map(([unit, text], i) => (
        <span key={unit} className="relative flex-1 min-w-0">
          <input className="field w-full pl-3! pr-11! text-right tabular-nums" inputMode="numeric" aria-label={`${label}, ${names[unit]}`} placeholder="0" autoComplete="off"
            value={text} onChange={e => onChange({...value, [unit]: e.target.value.replace(/\D/g, '').slice(0, i ? 2 : 3)})}/>
          <span className="absolute right-3 inset-y-0 flex items-center text-xs text-faint pointer-events-none">{unit}</span>
        </span>
      ))}
    </div>
  )
}
