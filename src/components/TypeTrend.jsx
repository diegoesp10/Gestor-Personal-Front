import React, {useState} from 'react'
import {ArrowLeft} from 'lucide-react'
import {total} from '../finance.js'
import {chartBars, DAY, groupRows, MONTH, periodLabel, YEAR} from '../grouping.js'
import {BarChart} from './BarChart.jsx'
import {Legend} from './Legend.jsx'

const periods = {[DAY]: 'día', [MONTH]: 'mes', [YEAR]: 'año'}
const sum = values => values.reduce((a, b) => a + b, 0)

/**
 * Importes por día, mes o año, apilados por tipo. `name` es lo que se mide (Ingresos, Gastos), `format` escribe sus importes y `series`, los tipos: [{label, color, has}].
 * El desglose solo se ve al señalar o pulsar una barra, y sin los tipos que no tienen importe.
 * Si `rows` no suma nada, no hay gráfica.
 * `selected` es la barra filtrada, `onSelect` recibe la clave de la pulsada y `onBack`, si lo hay, vuelve al año entero.
 */
export function TypeTrend({name, format, rows, series, year, m = 0, unit, selected, onSelect, onBack}) {
  const [hover, setHover] = useState(null)
  const sumBySeries = items => series.map(s => total(items.filter(s.has)))
  const totals = new Map(groupRows(rows, unit).map(g => [g.key, sumBySeries(g.rows)]))
  const bars = chartBars(rows, unit, year, m).map(bar => ({...bar, values: totals.get(bar.key) ?? series.map(() => 0)}))
  const focus = bars.find(b => b.key === (hover ?? selected))
  const breakdown = values => series.map((s, i) => ({...s, cents: values[i]})).filter(s => s.cents)
  // La barra con más tipos reserva el hueco, para que la gráfica no se mueva al pasar de una a otra.
  const tallest = bars.map(b => breakdown(b.values)).reduce((a, b) => b.length > a.length ? b : a, [])

  const header = (
    <div className="flex flex-wrap items-center gap-2">
      {onBack && <button className="btn px-2! min-h-8!" aria-label="Ver todo el año" title="Ver todo el año" onClick={onBack}><ArrowLeft/></button>}
      <h2 className="whitespace-nowrap">{name} por {periods[unit]}</h2>
      <span className="chip ml-auto whitespace-nowrap">{focus ? `${focus.label} · ${format(sum(focus.values))}` : periodLabel(year, m)}</span>
    </div>
  )
  if (!tallest.length) return <section className="panel p-5 sm:p-6">{header}<p className="muted mt-4">Sin {name.toLowerCase()} en este periodo.</p></section>

  return (
    <section className="panel p-5 sm:p-6">
      {header}
      <div className="grid *:[grid-area:1/1]">
        <div className="invisible" aria-hidden="true"><Legend {...{format}} items={tallest}/></div>
        {focus ? <Legend {...{format}} items={breakdown(focus.values)}/> : <p className="muted mt-1">Señala o pulsa una barra para ver el detalle.</p>}
      </div>
      <BarChart {...{bars, unit, year, m, selected, onSelect}} stacked onHover={setHover}
        describe={bar => [`${bar.label} ${format(sum(bar.values))}`, ...series.flatMap((s, i) => bar.values[i] ? `${s.label} ${format(bar.values[i])}` : [])].join(', ')}
        colorOf={(i, key) => series[i].color + (focus && focus.key !== key ? '55' : '')}/>
    </section>
  )
}
