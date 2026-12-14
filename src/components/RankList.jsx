import React from 'react'
import {money} from '../finance.js'
import {VIOLET} from '../theme.js'

/** Importes de mayor a menor con una barra proporcional. `items` es [{name, note, cents, color?}]
 * y `max`, el importe que ocupa todo el ancho: sirve para que dos listas compartan escala. */
export function RankList({items, max = Math.max(...items.map(i => i.cents))}) {
  return (
    <ul className="grid grid-cols-1 gap-3.5 mt-4">
      {items.map(({name, note, cents, color = VIOLET}) => (
        <li key={name} className="grid grid-cols-1 gap-1.5">
          <div className="flex items-baseline gap-2 text-[13px]">
            <span className="font-medium truncate" title={name}>{name}</span>
            <span className="muted whitespace-nowrap">{note}</span>
            <b className="ml-auto font-semibold tabular-nums whitespace-nowrap">{money(cents)}</b>
          </div>
          <div className="h-2.5 rounded-full" style={{width: cents / max * 100 + '%', background: color}}/>
        </li>
      ))}
    </ul>
  )
}
