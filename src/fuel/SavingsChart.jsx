import React, {useState} from 'react'
import {BarChart} from '../components/BarChart.jsx'
import {Legend} from '../components/Legend.jsx'
import {money} from '../finance.js'
import {chartBars, groupRows, periodLabel} from '../grouping.js'
import {walletTotal} from './fuel.js'
import {ORANGE, TEAL} from '../theme.js'

export const series = [
  {field: 'savedCents', label: 'Ahorrado', color: TEAL},
  {field: 'earnedCents', label: 'Saldo generado', color: ORANGE},
]

/** Ahorro y saldo generado con Waylet, con los mismos periodos que la gráfica de gasto. */
export function SavingsChart({rows, year, m, unit, selected, onSelect}) {
  const [hover, setHover] = useState(null)
  const totals = new Map(groupRows(rows, unit).map(g => [g.key, series.map(s => walletTotal(g.rows, s.field))]))
  const bars = chartBars(rows, unit, year, m).map(bar => ({...bar, values: totals.get(bar.key) ?? series.map(() => 0)}))
  const focus = bars.find(b => b.key === (hover ?? selected))
  const values = focus?.values ?? series.map(s => walletTotal(rows, s.field))

  if (!bars.some(b => b.values.some(Boolean)))
    return <section className="panel p-5 sm:p-6"><h2>Ahorro con Waylet</h2><p className="muted mt-4">Sin ahorro en este periodo.</p></section>

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2>Ahorro con Waylet</h2><span className="chip">{focus?.label ?? periodLabel(year, m)}</span></div>
      <Legend format={money} items={series.map((s, i) => ({...s, cents: values[i]}))}/>
      <BarChart {...{bars, unit, year, m, selected, onSelect}} onHover={setHover}
        describe={bar => [bar.label, ...series.map((s, i) => `${s.label} ${money(bar.values[i])}`)].join(', ')}
        colorOf={(i, key) => series[i].color + (focus && focus.key !== key ? '55' : '')}/>
    </section>
  )
}
