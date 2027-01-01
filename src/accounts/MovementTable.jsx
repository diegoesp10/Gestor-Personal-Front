import React from 'react'
import {categoryOptions} from '../categories.js'
import {sharedOption} from '../filters.js'
import {Pager} from '../components/Pager.jsx'
import {entityLabel, formatDate, signed, spent} from '../finance.js'
import {kinds, OTHER, ownKinds} from '../income/kinds.js'
import {useMenus} from '../menus/MenusContext.js'
import {BY_AMOUNT, BY_DATE, BY_TITLE, BY_TYPE} from '../search/search.js'
import {SearchTools} from '../search/SearchTools.jsx'
import {SortHeader} from '../search/SortHeader.jsx'
import {useSearch} from '../search/useSearch.js'
import {useTableSearch} from '../search/useTableSearch.js'
import {chargedMonth, chargeNote} from './cards.js'
import {movementFields} from './movementFilters.js'
import {styleOf} from './movements.js'
import {transferOf, transferTitle} from './transfers.js'

function MovementRow({movement, cards, accounts, own, onOpen}) {
  const {isIncome, isTransfer, isCharge, cents, included, chargeDate} = movement
  // No resta por sí mismo: va dentro de un cobro o de un total de tarjeta.
  const note = chargeDate ? chargeNote(chargeDate) : included && 'Ya está en el total de la tarjeta'
  const {Icon, color, label} = styleOf(movement, own)
  const title = isTransfer ? transferTitle(movement, accounts) : movement.title
  const card = cards.find(c => c.id === movement.cardId)
  const date = formatDate(movement.date)
  return (
    <tr className="expense-row" onClick={onOpen}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{'--tone': color}}><Icon/></span>
          <div className="min-w-0">
            <button className="font-semibold break-words text-left" title={isCharge ? 'Ver lo que incluye' : isTransfer ? 'Editar transferencia' : isIncome ? 'Ver en Ingresos' : 'Ver en Gastos'}>{title}</button>
            {movement.description && <p className="muted break-words">{movement.description}</p>}
            <p className="md:hidden muted">{[date, label, card && entityLabel(card)].filter(Boolean).join(' · ')}</p>
            {isCharge && <p className="muted">Lo gastado en {chargedMonth(movement)}</p>}
            {note && <p className="muted">{note}</p>}
          </div>
        </div>
      </td>
      <td className="max-md:hidden tabular-nums">{date}</td>
      <td className="max-md:hidden"><span className="chip inline-block max-w-full break-words">{label}</span>{card && <p className="muted mt-1 break-words">{entityLabel(card)}</p>}</td>
      <td className={'text-right whitespace-nowrap font-semibold tabular-nums ' + (isIncome ? 'text-positive' : note ? 'text-faint' : '')}>{(isIncome ? signed : spent)(cents)}</td>
    </tr>
  )
}

/** Lo que entra y lo que sale de una cuenta, junto. Pulsar un gasto o un ingreso lo abre en su sección, con `onMovement`, y un cobro de tarjeta, los gastos que incluye, con `onCharge`; las transferencias se editan aquí, con `onTransfer`. `custom` son las categorías de gasto propias y `version` cambia al recargar los datos. */
export function MovementTable({account, accounts, custom, version, onMovement, onCharge, onTransfer, onSignedOut}) {
  const search = useTableSearch()
  const {pageSize} = search
  const sorting = {sort: search.sort, onSort: search.sortBy}
  const own = useMenus()
  const categories = [...categoryOptions, ...custom], ownTypes = ownKinds(own.types)
  // «Otros» es a la vez categoría de gasto y tipo de ingreso, y un nombre propio puede serlo: el mismo hashtag encuentra los dos.
  const options = [...categories, ...[...kinds, ...ownTypes].filter(k => k.value !== OTHER && !categories.some(c => c.value === k.value)), sharedOption]
  const {items, page, pages, count, ready, error, goTo} = useSearch(`accounts/${account.id}/movements`,
    {...search.criteria, ...search.picked, pageSize}, {version, onSignedOut})
  return (
    <section className="panel ledger-panel">
      <SearchTools {...{search, options, count}} fields={movementFields({account, picked: search.picked, categories, incomeKinds: [...kinds, ...ownTypes]})} title={<h2>Movimientos <span className="chip ml-1">{count}</span></h2>}/>
      {error && <p role="alert" className="text-red-700 px-5 sm:px-6 pb-4">{error}</p>}
      <table className="ledger">
        <colgroup><col/><col className="w-42"/><col className="w-56"/><col className="w-42"/></colgroup>
        <thead><tr>
          <SortHeader column={BY_TITLE} {...sorting}>Concepto</SortHeader>
          <SortHeader column={BY_DATE} {...sorting}>Fecha</SortHeader>
          <SortHeader column={BY_TYPE} {...sorting}>Tipo<span className="ledger-wide"> y tarjeta</span></SortHeader>
          <SortHeader column={BY_AMOUNT} {...sorting} className="text-right">Importe</SortHeader>
        </tr></thead>
        <tbody>{items.map(m => <MovementRow key={[m.isCharge, m.isTransfer, m.isIncome, m.id, m.date].join('-')} movement={m} cards={account.cards} accounts={accounts} own={own}
          onOpen={() => m.isCharge ? onCharge(m) : m.isTransfer ? onTransfer(transferOf(m, account.id)) : onMovement({...m, accountId: account.id})}/>)}</tbody>
      </table>
      {!error && !count && <p className="p-8 text-center muted">{!ready ? 'Cargando movimientos…' : search.searching ? 'No hay movimientos con esta búsqueda.' : 'Esta cuenta aún no tiene movimientos.'}</p>}
      <div className="flex justify-end px-5 py-4 border-t border-line"><Pager {...{page, pages}} onChange={goTo} size={pageSize} onSize={search.setPageSize}/></div>
    </section>
  )
}
