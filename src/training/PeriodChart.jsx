import React, {useState} from 'react'
import {BarChart} from '../components/BarChart.jsx'
import {Legend} from '../components/Legend.jsx'
import {chartBars, DAY, groupRows, MONTH, periodLabel} from '../grouping.js'

const sum = values => values.reduce((a, b) => a + b, 0)

/** Unidades de la gráfica. El eje trabaja en centésimas, como con los céntimos: `scale` pasa un valor a ellas. */
export const HOURS = {scale: seconds => seconds / 36, tick: n => (n / 100).toLocaleString('es-ES') + ' h'}
export const KILOMETERS = {scale: meters => meters / 10, tick: n => (n / 100).toLocaleString('es-ES') + ' km'}
// Lo que se cuenta de uno en uno no tiene marcas a medias.
export const COUNT = {scale: n => n * 100, tick: n => n % 100 ? '' : (n / 100).toLocaleString('es-ES')}

/**
 * Entrenamientos por mes o, con un mes elegido, por día. `series` es [{label, color, valueOf}], `unit` una de las unidades
 * y `format` escribe un valor sin convertir. Pulsar un mes lo elige con `onMonth(año, mes)`.
 */
export function PeriodChart({title, rows, series, unit, format, year, m, stacked = false, empty, onMonth}) {
  const [hover, setHover] = useState(null)
  const grouping = m ? DAY : MONTH
  const totals = new Map(groupRows(rows, grouping).map(g => [g.key, series.map(s => sum(g.rows.map(s.valueOf)))]))
  const bars = chartBars(rows, grouping, year, m).map(bar => {
    const totalsOf = totals.get(bar.key) ?? series.map(() => 0)
    return {...bar, totals: totalsOf, values: totalsOf.map(unit.scale)}
  })
  const focus = bars.find(b => b.key === hover)
  const shown = focus?.totals ?? series.map((_, i) => sum(bars.map(b => b.totals[i])))
  const header = <div className="flex items-center justify-between gap-2"><h2>{title}</h2><span className="chip whitespace-nowrap">{focus?.label ?? periodLabel(year, m)}</span></div>
  if (!bars.some(b => sum(b.values))) return <section className="panel p-5 sm:p-6">{header}<p className="muted mt-4">{empty}</p></section>

  return (
    <section className="panel p-5 sm:p-6">
      {header}
      <Legend {...{format}} items={series.map((s, i) => ({...s, cents: shown[i]}))}/>
      <BarChart {...{bars, year, m, stacked}} unit={grouping} format={unit.tick} onHover={setHover}
        onSelect={key => grouping === MONTH && onMonth(+key.slice(0, 4), +key.slice(5, 7))}
        describe={bar => [bar.label, ...series.map((s, i) => `${s.label} ${format(bar.totals[i])}`)].join(', ')}
        colorOf={(i, key) => series[i].color + (focus && focus.key !== key ? '55' : '')}/>
    </section>
  )
}
