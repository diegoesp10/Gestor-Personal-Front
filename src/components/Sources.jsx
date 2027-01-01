import React, {useState} from 'react'
import {percent} from '../finance.js'
import {sourceParts} from '../sources.js'
import {Donut} from './Donut.jsx'

/**
 * Reparto del dinero por concepto: cada uno con el color de su tipo, más claro si hay varios del mismo.
 * `colorOf(movimiento)` da ese color, `nouns` es el nombre en singular y plural, `format` escribe los importes y, con `onSelect({sample, count, label})` cada concepto se puede pulsar.
 */
export function Sources({title, rows, colorOf, nouns, format, onSelect}) {
  const [active, setActive] = useState(null)
  const parts = sourceParts(rows, colorOf)
  const whole = parts.reduce((sum, p) => sum + p.cents, 0)
  const focus = parts.find(p => p.key === active)
  if (!whole) return null

  return (
    <section className="panel p-5 sm:p-6">
      <h2>{title}</h2>
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 mt-5">
        <Donut {...{parts, active}} onActive={setActive} className="w-56 lg:w-64 shrink-0">
          <span className="muted max-w-32 truncate">{focus?.label ?? 'Total'}</span>
          <strong className="text-xl font-semibold tracking-tight tabular-nums">{format(focus?.cents ?? whole)}</strong>
          {focus && <span className="muted">{percent(focus.cents / whole)}</span>}
        </Donut>
        <ul className="w-full max-w-2xl min-w-0">
          {parts.map(p => {
            const Row = onSelect && p.sample ? 'button' : 'div'
            return (
              <li key={p.key} onPointerEnter={() => setActive(p.key)} onPointerLeave={() => setActive(null)}>
                <Row onClick={Row === 'button' ? () => onSelect(p) : undefined}
                  className={'flex w-full items-center gap-3 px-3 py-2 rounded-xl text-left text-[13px] ' + (p.key === active ? 'bg-accent-wash' : '')} title={Row === 'button' ? p.count === 1 ? 'Ver este ' + nouns[0] : `Ver estos ${p.count} ${nouns[1]}` : undefined}>
                  <i className="size-3 rounded-full shrink-0" style={{background: p.color}}/>
                  <span className="min-w-0 sm:flex sm:items-baseline sm:gap-2">
                    <span className="block font-medium truncate" title={p.label}>{p.label}</span>
                    <span className="block muted font-normal whitespace-nowrap">{p.count} {nouns[p.count === 1 ? 0 : 1]}</span>
                  </span>
                  <span className="muted font-normal ml-auto tabular-nums whitespace-nowrap">{percent(p.cents / whole)}</span>
                  <b className="font-semibold tabular-nums whitespace-nowrap min-w-20 text-right">{format(p.cents)}</b>
                </Row>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
