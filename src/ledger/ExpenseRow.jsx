import React from 'react'
import {Pencil} from 'lucide-react'
import {categoryOf} from '../categories.js'
import {cost, formatDate, money} from '../finance.js'

export function ExpenseRow({expense, view, methodLabels, highlighted, onEdit}) {
  const {Icon, color, label} = categoryOf(expense)
  const method = methodLabels.get(expense.paymentMethodId)
  const date = formatDate(expense.date)
  return (
    <tr onClick={onEdit} className={'expense-row ' + (highlighted ? 'is-saved' : '')}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{background: color + '1c', color}}><Icon/></span>
          <div className="min-w-0">
            <button className="text-left font-semibold break-words">{expense.title}</button>
            {expense.description && <p className="muted break-words">{expense.description}</p>}
            <p className="md:hidden muted">{[date, label, method, expense.shared && 'Compartido'].filter(Boolean).join(' · ')}</p>
            {expense.included && <p className="muted">Desglose · no suma</p>}
          </div>
        </div>
      </td>
      <td className="max-md:hidden tabular-nums">{date}</td>
      <td className="max-md:hidden">
        <span className="chip inline-block">{label}</span>
        {expense.shared && <span className="chip inline-block ml-1 bg-[#dff5f0]! text-[#0b7266]!" title="Compartido al 50 %">50 %</span>}
        {method && <p className="muted mt-1 break-words">{method}</p>}
      </td>
      <td className="text-right whitespace-nowrap font-semibold tabular-nums">{money(cost(expense, view))}</td>
      <td className="max-md:hidden text-right"><Pencil className="inline text-slate-400"/></td>
    </tr>
  )
}
