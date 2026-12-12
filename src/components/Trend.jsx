import React, {useEffect, useRef, useState} from 'react'
import {money, total} from '../finance.js'
import {chartBars, DAY, groupRows, MONTH, NONE, YEAR} from '../grouping.js'

const titles = {[DAY]: 'Evolución diaria', [MONTH]: 'Evolución mensual', [YEAR]: 'Evolución anual'}
const ticks = [0, 1, 2, 3, 4]

// Ancho mínimo para que quepa la etiqueta de cada barra. Si no caben todas, la gráfica se desplaza.
function minBarWidth(unit, year, m) {
  if (unit === DAY) return m && year ? 18 : 40
  return unit === MONTH && year ? 0 : 46
}

/** Gasto por día, mes o año. `selected` es la barra filtrada y `onSelect` recibe la clave de la pulsada. */
export function Trend({rows, half, year, m, grouping, selected, onSelect}) {
  const [hover, setHover] = useState(null)
  const scroller = useRef(null)
  const unit = grouping === NONE ? MONTH : grouping
  const totals = new Map(groupRows(rows, unit).map(g => [g.key, total(g.rows, half)]))
  const bars = chartBars(rows, unit, year, m).map(bar => ({...bar, value: totals.get(bar.key) ?? 0}))
  const step = Math.max(100, Math.ceil(Math.max(0, ...bars.map(b => b.value)) / 40000) * 10000)
  const focus = bars.find(b => b.key === (hover ?? selected))
  const minWidth = minBarWidth(unit, year, m)

  // Si la gráfica no cabe, se empieza por lo más reciente.
  useEffect(() => {
    scroller.current.scrollLeft = m ? 0 : scroller.current.scrollWidth
  }, [unit, year, m, bars.length])

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2>{titles[unit]}</h2><span className="chip">{year || 'Todos los años'}</span></div>
      <div className="muted h-8 mt-1">{focus ? `${focus.label} · ${money(focus.value)}` : 'Selecciona una barra para ver su total'}</div>
      <div className="relative h-44 ml-12 mt-3 mb-9">
        {ticks.map(t => (
          <div key={t} style={{bottom: t * 25 + '%'}} className="absolute w-full border-b border-dashed border-slate-200">
            <span className="absolute right-full pr-2 -translate-y-1/2 text-[11px] text-slate-500 whitespace-nowrap">{(t * step / 100).toLocaleString('es-ES')} €</span>
          </div>
        ))}
        <div ref={scroller} className="absolute inset-x-0 top-0 -bottom-9 overflow-x-auto overflow-y-hidden">
          <div className="flex h-44" style={{minWidth: bars.length * minWidth}}>
            {bars.map(({key, label, short, value}) => (
              <button key={key} aria-label={`${label} ${money(value)}`} aria-pressed={key === selected} className="column"
                onClick={() => onSelect(key)} onFocus={() => setHover(key)} onBlur={() => setHover(null)}
                onMouseEnter={() => setHover(key)} onMouseLeave={() => setHover(null)}>
                <span style={{height: value / (4 * step) * 100 + '%', background: focus ? (focus.key === key ? '#4936ba' : '#d7d4fc') : '#7566ec'}}/>
                <b className={minWidth ? 'whitespace-nowrap' : 'max-sm:hidden'}>{short}</b>
                {!minWidth && <b className="sm:hidden">{short[0]}</b>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
