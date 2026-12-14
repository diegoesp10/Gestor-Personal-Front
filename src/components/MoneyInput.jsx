import React from 'react'

/** Céntimos más altos que admite la API en un saldo y en un movimiento. */
export const MAX_BALANCE = 99_999_999_999
export const MAX_AMOUNT = 999_999_999

/**
 * Entrada numérica de euros con céntimos, entre `min` y `max` céntimos. El valor es el texto del campo, vacío si lo escrito no es un número:
 * se rellena con `centsToInput` y se lee con `parseCents`.
 */
export function MoneyInput({min, max, value, onChange, className = '', ...props}) {
  const allowed = min < 0 ? /^[\d.,-]*$/ : /^[\d.,]*$/
  return (
    <input type="number" inputMode="decimal" step="0.01" min={min / 100} max={max / 100} placeholder="0,00" autoComplete="off"
      className={'field tabular-nums ' + className} value={value} onChange={e => onChange(e.target.value)}
      // Firefox y Safari dejan teclear letras en un campo numérico, aunque después no valgan.
      onBeforeInput={e => { if (e.data && !allowed.test(e.data)) e.preventDefault() }}
      // Al desplazar la página con la rueda no debe cambiar el importe.
      onWheel={e => e.currentTarget.blur()} {...props}/>
  )
}
