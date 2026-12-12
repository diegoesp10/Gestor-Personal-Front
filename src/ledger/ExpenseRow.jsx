import React from 'react'
import {Pencil} from 'lucide-react'
import {optionOf} from '../categories.js'
import {cost, formatDate, money} from '../finance.js'

export function ExpenseRow({expense, half, options, highlighted, onEdit}) {
  const {Icon, color, label} = options.find(o => o.value === optionOf(expense))
  const date = formatDate(expense.date)
  return (
    <tr onClick={onEdit} className={'expense-row ' + (highlighted ? 'is-saved' : '')}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{background: color + '1c', color}}><Icon/></span>
          <div className="min-w-0">
            <button className="text-left font-semibold break-words">{expense.title}</button>
            {expense.description && <p className="muted break-words">{expense.description}</p>}
            <p className="md:hidden muted">{date} · {label}</p>
            {expense.included && <p className="muted">Desglose · no suma</p>}
          </div>
        </div>
      </td>
      <td className="max-md:hidden tabular-nums">{date}</td>
      <td className="max-md:hidden"><span className="chip inline-block align-middle">{label}</span></td>
      <td className="text-right whitespace-nowrap font-semibold tabular-nums">{money(cost(expense, half))}</td>
      <td className="max-md:hidden text-right"><Pencil className="inline text-slate-400"/></td>
    </tr>
  )
}
