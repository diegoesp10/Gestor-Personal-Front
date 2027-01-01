import React from 'react'

/** Céntimos en euros, sin decimales sobrantes: el texto de serie de los ejes. */
export const euros = cents => (cents / 100).toLocaleString('es-ES') + ' €'

/** Líneas horizontales de una gráfica con su valor. `scale` es el resultado de `axisScale` o `rangeScale`. */
export function Grid({scale: {ticks, y}, format = euros}) {
  return ticks.map(tick => (
    <div key={tick} style={{bottom: y(tick) + '%'}} className={'absolute w-full border-b ' + (tick === 0 && ticks[0] < 0 ? 'border-ink' : 'border-line')}>
      <span className="absolute right-full pr-2 -translate-y-1/2 text-[11px] text-soft whitespace-nowrap">{format(tick)}</span>
    </div>
  ))
}
