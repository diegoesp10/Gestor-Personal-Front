import React from 'react'

/** Líneas horizontales de una gráfica con su importe. `scale` es el resultado de `axisScale`. */
export function Grid({scale: {ticks, y}}) {
  return ticks.map(tick => (
    <div key={tick} style={{bottom: y(tick) + '%'}} className={'absolute w-full border-b ' + (tick === 0 && ticks[0] < 0 ? 'border-ink' : 'border-line')}>
      <span className="absolute right-full pr-2 -translate-y-1/2 text-[11px] text-soft whitespace-nowrap">{(tick / 100).toLocaleString('es-ES')} €</span>
    </div>
  ))
}
