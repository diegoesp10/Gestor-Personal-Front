import React from 'react'
import {Pencil} from 'lucide-react'
import {formatDate, money} from '../finance.js'
import {useMenus} from '../menus/MenusContext.js'
import {kindOf} from './kinds.js'

export function IncomeRow({income, account, highlighted, onEdit}) {
  const {Icon, color, label} = kindOf(income, useMenus().menus)
  const date = formatDate(income.date)
  return (
    <tr onClick={onEdit} className={'expense-row ' + (highlighted ? 'is-saved' : '')}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{'--tone': color}}><Icon/></span>
          <div className="min-w-0">
            <button className="text-left font-semibold break-words">{income.title}</button>
            {income.description && <p className="muted break-words">{income.description}</p>}
            <p className="md:hidden muted">{[date, label, account].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      </td>
      <td className="max-md:hidden tabular-nums">{date}</td>
      <td className="max-md:hidden"><span className="chip inline-block max-w-full break-words">{label}</span>{account && <p className="muted mt-1 break-words">{account}</p>}</td>
      <td className="text-right whitespace-nowrap font-semibold tabular-nums">{money(income.cents)}</td>
      <td className="max-md:hidden text-right"><Pencil className="inline text-faint"/></td>
    </tr>
  )
}
