import React from 'react'
import {money} from '../finance.js'

/** Leyenda de una gráfica con el importe de cada serie. `items` es [{label, color, cents, format}]; sin `format`, en euros sin signo. */
export function Legend({items}) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 min-h-8 mt-1">
      {items.map(({label, color, cents, format = money}) => (
        <li key={label} className="muted flex items-center gap-2">
          <i className="size-2.5 rounded-full shrink-0" style={{background: color}}/>{label}
          <b className="font-semibold text-ink tabular-nums">{format(cents)}</b>
        </li>
      ))}
    </ul>
  )
}
