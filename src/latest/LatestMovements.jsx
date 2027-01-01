import React from 'react'
import {ArrowDownLeft, ArrowUpRight} from 'lucide-react'
import {ALL_ACCOUNTS} from '../accounts/accounts.js'
import {methodsOf, methodValue} from '../accounts/methods.js'
import {styleOf} from '../accounts/movements.js'
import {EXPENSE_COLOR, INCOME_COLOR} from '../compare/format.js'
import {formatDate, signed, spent} from '../finance.js'
import {useMenus} from '../menus/MenusContext.js'
import {latestOf, timeAgo} from './latest.js'
import {useLatest} from './useLatest.js'

const sides = [
  {key: 'income', title: 'Últimos ingresos', none: 'Sin ingresos apuntados.', Icon: ArrowDownLeft, color: INCOME_COLOR},
  {key: 'expense', title: 'Últimos gastos', none: 'Sin gastos apuntados.', Icon: ArrowUpRight, color: EXPENSE_COLOR},
]

/**
 * Los últimos ingresos y los últimos gastos por fecha, sean del tipo que sean, con el más reciente destacado. Común a todas las áreas.
 * No depende del periodo elegido, solo de la cuenta. `version` cambia al recargar los datos.
 * `onMovement(movimiento)` abre el que se pulsa en su sección.
 */
export function LatestMovements({accounts, account = ALL_ACCOUNTS, version, onMovement, onSignedOut}) {
  const {movements, failed} = useLatest({account, version, onSignedOut})
  const own = useMenus()
  if (failed) return <p role="alert" className="text-red-700">No se pudieron cargar los últimos movimientos.</p>

  const latest = latestOf(movements ?? [])
  const methods = methodsOf(accounts)
  const row = movement => ({
    movement, style: styleOf(movement, own), source: methods.find(m => m.value === methodValue(movement)), onOpen: () => onMovement(movement),
  })
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-5" aria-busy={!movements}>
      {sides.map(({key, none, ...side}) => <LatestCard key={key} {...side} rows={latest[key].map(row)} none={movements ? none : 'Cargando…'}/>)}
    </div>
  )
}

function LatestCard({title, none, Icon, color, rows: [last, ...others]}) {
  return (
    <section className="panel p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="shrink-0" style={{color}}/><h2 className="text-[15px]!">{title}</h2>
        {last && <span className="chip ml-auto whitespace-nowrap">{timeAgo(last.movement.date)}</span>}
      </div>
      {last ? <Last {...last}/> : <p className="muted">{none}</p>}
      {others.length > 0 && <ul className="mt-4 pt-3 border-t border-line grid grid-cols-1 gap-1">{others.map(row => <Other key={row.movement.id} {...row}/>)}</ul>}
    </section>
  )
}

const openLabel = ({isIncome, title}) => `Ver ${isIncome ? 'el ingreso' : 'el gasto'} «${title}»`
const details = (movement, source) => [formatDate(movement.date), source?.label].filter(Boolean).join(' · ')

const Amount = ({movement: {isIncome, cents}, className = ''}) => (
  <b className={`ml-auto font-semibold tabular-nums whitespace-nowrap ${isIncome ? 'text-positive' : ''} ${className}`}>{(isIncome ? signed : spent)(cents)}</b>
)

function Last({movement, style: {Icon, color}, source, onOpen}) {
  return (
    <div className="flex items-center gap-3 open-row" onClick={onOpen}>
      <span className="symbol" style={{'--tone': color}}><Icon/></span>
      <div className="min-w-0">
        <button className="font-semibold break-words text-left" title={openLabel(movement)}>{movement.title}</button>
        <p className="muted break-words">{details(movement, source)}</p>
      </div>
      <Amount movement={movement} className="text-lg sm:text-2xl tracking-tight"/>
    </div>
  )
}

function Other({movement, style: {Icon, color}, source, onOpen}) {
  return (
    <li className="flex items-center gap-3 text-[13px] open-row" onClick={onOpen}>
      <span className="select-icon" style={{'--tone': color}}><Icon/></span>
      <div className="min-w-0">
        <button className="block max-w-full font-medium text-left truncate" title={openLabel(movement)}>{movement.title}</button>
        <p className="text-xs text-soft truncate" title={source?.label}>{details(movement, source)}</p>
      </div>
      <Amount movement={movement}/>
    </li>
  )
}
