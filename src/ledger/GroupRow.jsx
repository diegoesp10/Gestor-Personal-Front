import React from 'react'
import {ChevronRight} from 'lucide-react'
import {money, total} from '../finance.js'

/** Cabecera de un grupo de gastos: al pulsarla se ven sus movimientos. */
export function GroupRow({group, view, open, onToggle}) {
  const {label, rows} = group
  return (
    <tr className="group-row" onClick={onToggle}>
      <td colSpan={3}>
        <button className="inline-flex items-center gap-2 font-semibold align-middle" aria-expanded={open}>
          <ChevronRight className={'shrink-0 text-slate-400 transition-transform ' + (open ? 'rotate-90' : '')}/>{label}
        </button>
        <span className="chip ml-2 inline-block align-middle">{rows.length}</span>
      </td>
      <td className="text-right whitespace-nowrap font-semibold tabular-nums">{money(total(rows, view))}</td>
      <td className="max-md:hidden"/>
    </tr>
  )
}
