import React from 'react'
import {MAX_BALANCE} from '../components/amounts.js'
import {MoneyInput} from '../components/MoneyInput.jsx'
import {entityLabel} from '../finance.js'

// Dentro de una ventana los desplegables son nativos: los de la web se pintan en la página y quedarían detrás.
export function AccountField({label, accounts, value, onChange}) {
  return (
    <label className="block mt-4">{label}
      <select className="field" value={value} onChange={e => onChange(Number(e.target.value))}>
        {accounts.map(a => <option key={a.id} value={a.id}>{entityLabel(a)}</option>)}
      </select>
    </label>
  )
}

export function NameField({value, onChange, placeholder}) {
  return (
    <label className="block mt-4">Nombre
      <input className="field" placeholder={placeholder} required pattern=".*\S.*" maxLength={40} autoComplete="off" value={value} onChange={e => onChange(e.target.value)}/>
    </label>
  )
}

const DIGITS = 4
/** Si se pega el número completo, solo quedan las cuatro últimas cifras: el resto no sale del navegador. */
export function DigitsField({value, onChange}) {
  return (
    <label className="block mt-4">Últimas 4 cifras <span className="muted font-normal">(opcional)</span>
      <input className="field tabular-nums" inputMode="numeric" pattern={`[0-9]{${DIGITS}}`} title="Cuatro cifras" autoComplete="off" value={value}
        onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(-DIGITS))}/>
    </label>
  )
}

export function BalanceField({label, required = false, value, onChange}) {
  return (
    <label className="block mt-4">{label} {!required && <span className="muted font-normal">(opcional)</span>}
      <MoneyInput required={required} min={-MAX_BALANCE} max={MAX_BALANCE} {...{value, onChange}}/>
    </label>
  )
}
