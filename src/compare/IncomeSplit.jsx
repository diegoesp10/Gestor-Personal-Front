import React from 'react'
import {groupStyles} from '../categories.js'
import {group, signed, spent, total} from '../finance.js'
import {balanceColor, percent} from './format.js'

/** En qué se va lo que entra: cada tipo de gasto y lo que queda, sobre los ingresos del periodo. */
export function IncomeSplit({period}) {
  const {income, expense, balance} = period
  const spending = groupStyles.map((style, i) => ({...style, cents: total(period.expenses.filter(e => group(e) === i)), format: spent}))
  const parts = [{label: 'Balance', color: balanceColor(1), cents: Math.max(0, balance), format: signed}, ...spending].filter(p => p.cents)
  // Si se gasta más de lo que entra, la barra entera es el gasto.
  const whole = Math.max(income, expense)
  const share = cents => percent(income ? cents / income : 0)

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2>En qué se va lo que entra</h2><span className="chip">{period.label}</span></div>
      <div aria-hidden="true" className="flex gap-[2px] h-9 mt-5 rounded-xl overflow-hidden bg-line">
        {parts.map(p => <i key={p.label} title={`${p.label}: ${p.format(p.cents)}`} style={{width: p.cents / whole * 100 + '%', background: p.color}}/>)}
      </div>
      {!parts.length && <p className="muted mt-4">Sin datos en este periodo.</p>}
      <ul className="mt-4 divide-y divide-line">
        {parts.map(({label, color, cents, format}) => (
          <li key={label} className="flex items-center gap-2.5 py-2.5 text-[13px]">
            <i className="size-2.5 rounded-full shrink-0" style={{background: color}}/>
            <span className="truncate">{label}</span>
            <span className="ml-auto tabular-nums whitespace-nowrap text-soft">{format(cents)}</span>
            <b className="w-14 text-right font-semibold tabular-nums whitespace-nowrap">{share(cents)}</b>
          </li>
        ))}
      </ul>
      {balance < 0 && <p className="text-red-700 text-[13px] mt-2">Balance {signed(balance)}</p>}
    </section>
  )
}
