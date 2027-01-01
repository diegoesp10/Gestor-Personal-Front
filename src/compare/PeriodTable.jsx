import React from 'react'
import {signed, spent} from '../finance.js'
import {savingRate} from './compare.js'
import {balanceColor, balanceText, EXPENSE_COLOR, INCOME_COLOR, inProgress, percent} from './format.js'

const Bar = ({cents, max, color}) => <div className="h-1.5 rounded-full" style={{width: cents / max * 100 + '%', background: color}}/>

/** Tabla de periodos, del más reciente al más antiguo, con su total. Pulsar uno lo abre en detalle. */
export function PeriodTable({title, periods, total, selected, onSelect}) {
  const max = Math.max(1, ...periods.flatMap(p => [p.income, p.expense]))
  const cells = p => <>
    <td className="text-right tabular-nums whitespace-nowrap">{signed(p.income)}</td>
    <td className="text-right tabular-nums whitespace-nowrap">{spent(p.expense)}</td>
    <td className={'text-right tabular-nums whitespace-nowrap font-semibold ' + balanceText(p.balance)}>{signed(p.balance)}</td>
    <td className="max-sm:hidden text-right tabular-nums whitespace-nowrap">{percent(savingRate(p))}</td>
  </>

  return (
    <section className="panel overflow-hidden">
      <h2 className="p-5 sm:px-6">{title} <span className="chip ml-1">{periods.length}</span></h2>
      <table className="periods">
        <thead><tr><th>Periodo</th><th className="max-lg:hidden w-1/4" aria-label="Comparación"/><th className="text-right">Ingresos</th><th className="text-right">Gastos</th><th className="text-right">Balance</th><th className="max-sm:hidden text-right">Ahorro</th></tr></thead>
        <tbody>
          {periods.toReversed().map(p => (
            <tr key={p.key} onClick={() => onSelect(p.key)} className={'cursor-pointer hover:bg-accent-wash ' + (p.key === selected ? 'bg-accent-wash' : '')}>
              <td>
                <button aria-pressed={p.key === selected} className="text-left font-semibold"><span className="sm:hidden">{p.short}</span><span className="max-sm:hidden">{p.label}</span></button>
                {inProgress(p.key) && <span className="chip ml-2 max-sm:hidden">En curso</span>}
              </td>
              <td className="max-lg:hidden"><div className="grid gap-[2px]"><Bar cents={p.income} max={max} color={INCOME_COLOR}/><Bar cents={p.expense} max={max} color={EXPENSE_COLOR}/></div></td>
              {cells(p)}
            </tr>
          ))}
        </tbody>
        <tfoot><tr className="font-semibold" style={{background: balanceColor(total.balance) + '14'}}><td>Total</td><td className="max-lg:hidden"/>{cells(total)}</tr></tfoot>
      </table>
    </section>
  )
}
