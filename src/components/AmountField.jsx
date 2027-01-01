import React from 'react'
import {MAX_AMOUNT} from './amounts.js'
import {MoneyInput} from './MoneyInput.jsx'

/** Importe de un movimiento en euros, siempre mayor que cero. */
export function AmountField({form, label, value, onChange}) {
  return (
    <div className="relative">
      <MoneyInput form={form} aria-label={label} required min={1} max={MAX_AMOUNT} className="w-full pr-7! text-right" {...{value, onChange}}/>
      <span className="absolute right-3 bottom-0 h-[42px] flex items-center text-faint pointer-events-none">€</span>
    </div>
  )
}
