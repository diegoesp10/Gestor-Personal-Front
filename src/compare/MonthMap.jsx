import React from 'react'
import {months as names} from '../finance.js'
import {balanceColor, signed} from './format.js'

const pad = n => String(n).padStart(2, '0')
const euros = cents => Math.round(cents / 100).toLocaleString('es-ES', {signDisplay: 'exceptZero'})

/** Lo que queda cada mes, con un año por fila: más intenso cuanto más sobra, en azul, o falta, en rojo. */
export function MonthMap({months, onSelect}) {
  const byKey = new Map(months.map(m => [m.key, m]))
  const years = [...new Set(months.map(m => m.key.slice(0, 4)))].reverse()
  const max = Math.max(1, ...months.map(m => Math.abs(m.balance)))
  const tint = cents => !cents ? 'var(--color-wash)' : balanceColor(cents) + Math.round((.08 + .42 * Math.abs(cents) / max) * 255).toString(16).padStart(2, '0')

  return (
    <section className="panel p-5 sm:p-6">
      <h2>Mes a mes, cada año</h2>
      <p className="muted mt-1">Balance en euros: + en azul, - en rojo y 0 si no hay datos. Pulsa un mes para verlo en detalle.</p>
      <div className="overflow-x-auto mt-4">
        <div className="grid grid-cols-[auto_repeat(12,minmax(52px,1fr))] gap-1 text-center text-xs">
          <span/>{names.map(name => <span key={name} className="text-soft pb-1">{name.slice(0, 3)}</span>)}
          {years.map(year => (
            <React.Fragment key={year}>
              <b className="font-semibold self-center pr-3">{year}</b>
              {names.map((name, i) => {
                const month = byKey.get(`${year}-${pad(i + 1)}`)
                return (
                  <button key={name} title={`${month.label}: ${signed(month.balance)}`} aria-label={`${month.label}, ${signed(month.balance)}`} onClick={() => onSelect(month.key)}
                    className={'h-11 rounded-xl tabular-nums hover:ring-2 ring-inset ring-accent ' + (month.balance ? 'font-semibold' : 'text-soft')} style={{background: tint(month.balance)}}>{euros(month.balance)}</button>
                )
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
