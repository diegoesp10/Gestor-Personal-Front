import React from 'react'
import {PieChart} from 'lucide-react'
import {totalsBy} from '../filters.js'
import {money, total} from '../finance.js'

const percent = n => (n * 100).toFixed(1).replace('.', ',') + ' %'

export function Distribution({rows, view, options, filter}) {
  const amount = total(rows, view)
  const parts = totalsBy(options, rows, view).filter(p => p.n).sort((a, b) => b.n - a.n)
  let start = 0
  const stops = parts.map(({n, color}) => {
    const from = start
    start += 100 * n / amount
    return `${color} ${from}% ${start}%`
  })

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex justify-between items-center"><h2>Distribución</h2><PieChart className="text-slate-400"/></div>
      <div className="flex items-center justify-around gap-4 min-h-52 pt-4 sm:pt-6">
        <div className="donut" style={{background: amount ? `conic-gradient(${stops.join(',')})` : '#e9edf4'}}>
          <div><strong className="text-2xl font-bold">{parts.length}</strong><span className="muted">{parts.length === 1 ? 'tipo' : 'tipos'}</span></div>
        </div>
        <div className="grow max-w-64 min-w-0">
          {parts.map(p => (
            <button key={p.value} title={`${p.label}: ${money(p.n)}`} onClick={() => filter(p.value)}
              className="flex w-full items-center gap-2 py-2 text-[13px] hover:text-violet-700">
              <i className="size-2 rounded-full shrink-0" style={{background: p.color}}/>
              <span className="truncate">{p.label}</span>
              <b className="ml-auto tabular-nums whitespace-nowrap">{percent(p.n / amount)}</b>
            </button>
          ))}
          {!amount && <span className="muted">Sin gastos computados</span>}
        </div>
      </div>
    </section>
  )
}
