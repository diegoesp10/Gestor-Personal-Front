import React from 'react'

const GAP = 0.6
const MIN_LENGTH = 0.4

/**
 * Gráfico circular. `parts` es [{key, label, cents, color}] y `children`, lo que va en el centro.
 * `active` es la clave del trozo resaltado. La leyenda la pone quien lo usa: da los nombres y las cifras.
 */
export function Donut({parts, active, onActive, children, className = ''}) {
  const whole = parts.reduce((sum, p) => sum + p.cents, 0)
  const gap = parts.length > 1 ? GAP : 0
  let start = 0
  return (
    <div className={'donut ' + className}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {!whole && <circle cx="50" cy="50" r="43" className="stroke-line"/>}
        {whole > 0 && parts.map(({key, cents, color}) => {
          const length = cents / whole * 100
          const from = start
          start += length
          return <circle key={key} cx="50" cy="50" r="43" pathLength="100" stroke={color} opacity={active != null && active !== key ? .3 : 1}
            strokeDasharray={`${Math.max(length - gap, MIN_LENGTH)} 100`} strokeDashoffset={-from}
            onPointerEnter={() => onActive(key)} onPointerLeave={() => onActive(null)}/>
        })}
      </svg>
      <div>{children}</div>
    </div>
  )
}
