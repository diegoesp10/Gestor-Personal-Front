import React from 'react'
import {ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight} from 'lucide-react'
import {expenseMovement, incomeMovement} from '../accounts/movements.js'
import {customOptions, spendingOptions} from '../categories.js'
import {RankList} from '../components/RankList.jsx'
import {Select} from '../components/Select.jsx'
import {matchesFilter, totalsBy} from '../filters.js'
import {signed, spent} from '../finance.js'
import {sourcesOf} from '../sources.js'
import {kindOf} from '../income/kinds.js'
import {useMenus} from '../menus/MenusContext.js'
import {savingRate} from './compare.js'
import {Delta} from './Delta.jsx'
import {balanceColor, EXPENSE_COLOR, INCOME_COLOR, inProgress, percent} from './format.js'

const share = (cents, whole) => percent(whole ? cents / whole : 0)

function Side({label, Icon, color, cents, format, max, items, empty, before, lessIsBetter}) {
  return (
    <div className="p-5 sm:p-6 min-w-0">
      <div className="flex items-center gap-3">
        <span className="symbol" style={{'--tone': color}}><Icon/></span>
        <div className="min-w-0"><p className="muted">{label}</p><strong className="text-2xl font-semibold tracking-tight tabular-nums">{format(cents)}</strong></div>
      </div>
      <div className="h-3 mt-4 rounded-full bg-line"><div className="h-full rounded-full" style={{width: max ? cents / max * 100 + '%' : 0, background: color}}/></div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 min-h-5 mt-3">{before.map(({label, cents: previous}) => <Delta key={label} now={cents} before={previous} {...{label, lessIsBetter}}/>)}</p>
      {items.length ? <RankList {...{items, max, format}}/> : <p className="muted mt-4">{empty}</p>}
    </div>
  )
}

/**
 * Un periodo en detalle: a un lado lo que entra y al otro lo que sale, con la misma escala.
 * `references` son los periodos con los que se compara, [{label, income, expense}], y `periods` todos los que se pueden elegir.
 * Pulsar un concepto o una categoría lleva a su movimiento, con `onMovement`, o a todos los que tenga, con `onGroup`.
 */
export function FaceToFace({period, periods, references, onSelect, onMovement, onGroup}) {
  const {income, expense, balance} = period
  const {menus, types} = useMenus()
  const index = periods.indexOf(period)
  const max = Math.max(income, expense)
  const sources = sourcesOf(period.incomes).map(s => ({name: s.name, note: share(s.cents, income), cents: s.cents, color: kindOf(s.sample, types).color,
    onSelect: () => s.count === 1 ? onMovement(incomeMovement(s.sample)) : onGroup({isIncome: true, concept: s.name, period: period.key})}))
  const spending = totalsBy([...spendingOptions, ...customOptions(period.expenses, menus)], period.expenses)
    .filter(o => o.n).sort((a, b) => b.n - a.n)
    .map(o => ({name: o.label, note: share(o.n, expense), cents: o.n, color: o.color, onSelect: () => openCategory(o.value)}))
  function openCategory(category) {
    const [first, ...others] = period.expenses.filter(e => matchesFilter(e, category))
    if (others.length) onGroup({isIncome: false, category, period: period.key})
    else onMovement(expenseMovement(first))
  }
  // Los meses se agrupan por año; los años van en una sola lista.
  const byYear = Map.groupBy(periods.toReversed(), p => p.key.length > 4 ? p.key.slice(0, 4) : '')
  const groups = [...byYear].map(([label, periods]) => ({label, options: periods.map(p => ({value: p.key, label: p.label}))}))
  const before = key => references.map(r => ({label: r.label, cents: r[key]}))

  return (
    <section id="cara-a-cara" className="panel scroll-mt-5 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 p-5 sm:px-6 border-b border-line">
        <h2 className="mr-auto">Cara a cara {inProgress(period.key) && <span className="chip ml-1">En curso</span>}</h2>
        <div className="flex items-center gap-1">
          <button className="icon-btn" aria-label="Anterior" disabled={index === 0} onClick={() => onSelect(periods[index - 1].key)}><ChevronLeft/></button>
          <Select label="Periodo" className="w-44" value={period.key} groups={groups} onChange={onSelect}/>
          <button className="icon-btn" aria-label="Siguiente" disabled={index === periods.length - 1} onClick={() => onSelect(periods[index + 1].key)}><ChevronRight/></button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 max-md:divide-y md:divide-x divide-line">
        <Side label="Entra" Icon={ArrowDownLeft} color={INCOME_COLOR} cents={income} format={signed} before={before('income')} items={sources} max={max} empty="Sin ingresos."/>
        <Side label="Sale" Icon={ArrowUpRight} color={EXPENSE_COLOR} cents={expense} format={spent} before={before('expense')} items={spending} max={max} empty="Sin gastos." lessIsBetter/>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 sm:px-6 py-4 border-t border-line" style={{background: balanceColor(balance) + '14'}}>
        <span className="font-medium">Balance</span>
        <strong className="text-xl font-semibold tabular-nums">{signed(balance)}</strong>
        <span className="muted">{period.months ? percent(savingRate(period)) + ' de lo que entra' : 'Sin ingresos y gastos que comparar'}</span>
        {period.months > 1 && <span className="muted sm:ml-auto">{signed(Math.round(balance / period.months))} al mes</span>}
      </div>
    </section>
  )
}
