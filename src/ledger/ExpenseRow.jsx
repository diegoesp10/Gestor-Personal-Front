import React from 'react'
import {Pencil} from 'lucide-react'
import {Receipts} from './Receipts.jsx'
import {methodValue} from '../accounts/methods.js'
import {categoryOf} from '../categories.js'
import {formatDate, money} from '../finance.js'
import {useMenus} from '../menus/MenusContext.js'

export function ExpenseRow({expense, methodLabels, highlighted, onEdit}) {
  const {Icon, color, label} = categoryOf(expense, useMenus().menus)
  const method = methodLabels.get(methodValue(expense))
  const date = formatDate(expense.date)
  return (
    <tr onClick={onEdit} className={'expense-row ' + (highlighted ? 'is-saved' : '')}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{'--tone': color}}><Icon/></span>
          <div className="min-w-0">
            <button className="text-left font-semibold break-words">{expense.title}</button>
            {expense.description && <p className="muted break-words">{expense.description}</p>}
            <Receipts entry={expense} items={expense.receipts ?? []}/>
            <p className="md:hidden muted">{[date, label, method, expense.shared && 'Compartido'].filter(Boolean).join(' · ')}</p>
            {expense.refuel && <p className="muted break-words">{expense.refuel.station} · Ahorro {money(expense.refuel.savedCents)} · Saldo generado {money(expense.refuel.earnedCents)}</p>}
            {expense.detailed > 0 && <p className="muted">{money(expense.detailed)} detallados · {money(expense.cents - expense.detailed)} sin detallar</p>}
          </div>
        </div>
      </td>
      <td className="max-md:hidden tabular-nums">{date}</td>
      <td className="max-md:hidden">
        <span className="chip inline-block max-w-full break-words">{label}</span>
        {expense.shared && <span className="chip inline-block ml-1 bg-positive-wash! text-positive!">Compartido</span>}
        {method && <p className="muted mt-1 break-words">{method}</p>}
      </td>
      <td className="text-right whitespace-nowrap font-semibold tabular-nums">{money(expense.cents)}</td>
      <td className="max-md:hidden text-right"><Pencil className="inline text-faint"/></td>
    </tr>
  )
}
