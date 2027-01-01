import React, {useEffect, useRef} from 'react'
import {DAY, MONTH} from '../grouping.js'
import {Grid} from './Grid.jsx'
import {axisScale} from './scale.js'

const sum = values => values.reduce((a, b) => a + b, 0)

// Ancho mínimo para que quepa la etiqueta de cada barra. Si no caben todas, la gráfica se desplaza.
function minBarWidth(unit, year, m) {
  if (unit === DAY) return m && year ? 18 : 40
  return unit === MONTH && year ? 0 : 46
}

/**
 * Columnas por periodo con una o más series, juntas o, con `stacked`, una sobre otra. `bars` es [{key, label, short, values}], con un valor por serie, en céntimos
 * o en las centésimas de otra unidad, que `format` escribe en el eje. Los negativos salen por debajo del cero. `describe` da el texto de cada barra
 * y `colorOf(serie, clave)` su color.
 */
export function BarChart({bars, unit, year, m, selected, onSelect, onHover, describe, colorOf, format, stacked = false}) {
  const scroller = useRef(null)
  const scale = axisScale(bars.flatMap(b => stacked ? sum(b.values) : b.values))
  const zero = scale.y(0)
  // Alturas relativas al lado del cero en el que está la barra.
  const height = value => (value > 0 ? (scale.y(value) - zero) / (100 - zero) : value < 0 ? (zero - scale.y(value)) / zero : 0) * 100 + '%'
  const minWidth = minBarWidth(unit, year, m)

  // Si la gráfica no cabe, se empieza por lo más reciente.
  useEffect(() => {
    scroller.current.scrollLeft = m ? 0 : scroller.current.scrollWidth
  }, [unit, year, m, bars.length])

  return (
    <div className="relative h-44 ml-12 mt-3 mb-9">
      <Grid {...{scale, format}}/>
      <div ref={scroller} className="absolute inset-x-0 top-0 -bottom-9 overflow-x-auto overflow-y-hidden">
        <div className="flex h-44" style={{minWidth: bars.length * minWidth}}>
          {bars.map(bar => (
            <button key={bar.key} aria-label={describe(bar)} aria-pressed={bar.key === selected} className="column"
              onClick={() => onSelect(bar.key)} onFocus={() => onHover(bar.key)} onBlur={() => onHover(null)}
              onMouseEnter={() => onHover(bar.key)} onMouseLeave={() => onHover(null)}>
              <div className="bars items-end" style={{bottom: zero + '%'}}>
                {stacked ? (
                  <span className="flex flex-col-reverse gap-[2px] overflow-hidden" style={{width: '62%', height: height(sum(bar.values))}}>
                    {bar.values.map((value, i) => value > 0 && <i key={i} style={{flex: value, background: colorOf(i, bar.key)}}/>)}
                  </span>
                ) : bar.values.map((value, i) => (
                  <span key={i} style={{width: 62 / bar.values.length + '%', height: height(Math.max(0, value)), background: colorOf(i, bar.key)}}/>
                ))}
              </div>
              {zero > 0 && (
                <div className="bars items-start" style={{top: 100 - zero + '%', bottom: 0}}>
                  {bar.values.map((value, i) => (
                    <span key={i} className="below" style={{width: 62 / bar.values.length + '%', height: height(Math.min(0, value)), background: colorOf(i, bar.key)}}/>
                  ))}
                </div>
              )}
              <b className={minWidth ? 'whitespace-nowrap' : 'max-sm:hidden'}>{bar.short}</b>
              {!minWidth && <b className="sm:hidden">{bar.short[0]}</b>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
