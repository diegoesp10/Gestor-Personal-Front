import React, {useState} from 'react'
import {BarChart} from '../components/BarChart.jsx'
import {Legend} from '../components/Legend.jsx'
import {signed, spent} from '../finance.js'
import {balanceColor, EXPENSE_COLOR, INCOME_COLOR} from './format.js'

const colors = [INCOME_COLOR, EXPENSE_COLOR]

/**
 * Ingresos junto a gastos y, debajo, lo que queda en cada periodo. `total` es el resumen de todos.
 * Las dos gráficas comparten el periodo señalado; pulsar una barra lo abre en detalle.
 */
export function BalanceTrend({title, periods, total, unit, year, selected = null, onSelect}) {
  const [hover, setHover] = useState(null)
  const focus = periods.find(p => p.key === (hover ?? selected))
  const {income, expense, balance} = focus ?? total
  const faded = key => focus && focus.key !== key ? '55' : ''
  const balances = new Map(periods.map(p => [p.key, p.balance]))
  const chart = {unit, year, m: 0, selected, onSelect, onHover: setHover}

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2>{title}</h2><span className="chip">{focus?.label ?? total.label}</span></div>
      <Legend format={signed} items={[{label: 'Ingresos', color: INCOME_COLOR, cents: income}, {label: 'Gastos', color: EXPENSE_COLOR, cents: -expense}]}/>
      <BarChart {...chart} bars={periods.map(p => ({...p, values: [p.income, p.expense]}))}
        describe={p => `${p.label}, ingresos ${signed(p.income)}, gastos ${spent(p.expense)}`} colorOf={(i, key) => colors[i] + faded(key)}/>
      <div className="border-t border-line pt-4">
        <Legend format={signed} items={[{label: 'Balance', color: balanceColor(balance), cents: balance}]}/>
        <BarChart {...chart} bars={periods.map(p => ({...p, values: [p.balance]}))}
          describe={p => `${p.label}, balance ${signed(p.balance)}`} colorOf={(_, key) => balanceColor(balances.get(key)) + faded(key)}/>
      </div>
    </section>
  )
}
