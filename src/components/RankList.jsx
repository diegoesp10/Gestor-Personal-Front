import React from 'react'
import {VIOLET} from '../theme.js'

/** Cantidades de mayor a menor con una barra proporcional. `format` las escribe. `items` es [{name, note, cents, color?, onSelect?}],
 * donde los que tienen `onSelect` se pueden pulsar, y `max`, el importe que ocupa todo el ancho: sirve para que dos listas compartan escala. */
export function RankList({items, max = Math.max(...items.map(i => i.cents)), format}) {
  return (
    <ul className="grid grid-cols-1 gap-3.5 mt-4">
      {items.map(({name, note, cents, color = VIOLET, onSelect}) => (
        <li key={name} className={'grid grid-cols-1 gap-1.5 ' + (onSelect ? 'open-row' : '')} onClick={onSelect}>
          <div className="flex items-baseline gap-2 text-[13px]">
            {onSelect ? <button className="font-medium truncate text-left" title={'Ver ' + name}>{name}</button> : <span className="font-medium truncate" title={name}>{name}</span>}
            <span className="muted whitespace-nowrap">{note}</span>
            <b className="ml-auto font-semibold tabular-nums whitespace-nowrap">{format(cents)}</b>
          </div>
          <div className="h-2.5 rounded-full" style={{width: cents / max * 100 + '%', background: color}}/>
        </li>
      ))}
    </ul>
  )
}
