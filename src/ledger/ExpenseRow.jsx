import React from 'react'
import {Pencil} from 'lucide-react'
import {categoryStyle} from '../categories.js'
import {cost, isMonthly, money, month, months} from '../finance.js'

const formatDate = e => isMonthly(e)
  ? `${months[month(e) - 1].slice(0, 3)} ${e.date.slice(0, 4)}`
  : e.date.split('-').reverse().join('/')

export function ExpenseRow({expense, half, highlighted, onEdit}) {
  const {Icon, color} = categoryStyle(expense.category)
  const date = formatDate(expense)
  return (
    <tr onClick={onEdit} className={'expense-row ' + (highlighted ? 'is-saved' : '')}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{background: color + '1c', color}}><Icon/></span>
          <div className="min-w-0">
            <button className="text-left font-semibold break-words">{expense.title}</button>
            <p className="md:hidden muted">{date} · {expense.category}</p>
            {expense.included && <p className="muted">Desglose · no suma</p>}
          </div>
        </div>
      </td>
      <td className="max-md:hidden">{date}</td>
      <td className="max-md:hidden"><span className="chip">{expense.category}</span></td>
      <td className="text-right whitespace-nowrap font-semibold tabular-nums">{money(cost(expense, half))}</td>
      <td className="max-md:hidden text-right"><Pencil className="inline text-slate-400"/></td>
    </tr>
  )
}
