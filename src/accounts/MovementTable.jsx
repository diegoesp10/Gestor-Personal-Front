import React from 'react'
import {categoryOf, categoryOptions} from '../categories.js'
import {sharedOption} from '../filters.js'
import {Pager} from '../components/Pager.jsx'
import {entityLabel, formatDate, money} from '../finance.js'
import {kindOf, kinds, OTHER} from '../income/kinds.js'
import {useMenus} from '../menus/MenusContext.js'
import {BY_AMOUNT, BY_DATE, BY_TITLE, BY_TYPE} from '../search/search.js'
import {SearchTools} from '../search/SearchTools.jsx'
import {SortHeader} from '../search/SortHeader.jsx'
import {useSearch} from '../search/useSearch.js'
import {useTableSearch} from '../search/useTableSearch.js'
import {transferOf, transferStyle, transferTitle} from './transfers.js'

// «Otros» es a la vez categoría de gasto y tipo de ingreso: el mismo hashtag encuentra los dos.
const searchOptions = [...categoryOptions, ...kinds.filter(k => k.value !== OTHER), sharedOption]

function styleOf({isTransfer, isIncome, type}, menus) {
  if (isTransfer) return transferStyle
  return isIncome ? kindOf({kind: type}, menus) : categoryOf({category: type}, menus)
}

function MovementRow({movement, cards, accounts, menus, onTransfer}) {
  const {isIncome, isTransfer, cents, included} = movement
  const {Icon, color, label} = styleOf(movement, menus)
  const title = isTransfer ? transferTitle(movement, accounts) : movement.title
  const card = cards.find(c => c.id === movement.cardId)
  const date = formatDate(movement.date)
  return (
    <tr className={'expense-row ' + (isTransfer ? '' : 'cursor-default!')} onClick={isTransfer ? onTransfer : undefined}>
      <td>
        <div className="flex gap-3 items-center">
          <span className="symbol" style={{'--tone': color}}><Icon/></span>
          <div className="min-w-0">
            {isTransfer
              ? <button className="font-semibold break-words text-left" title="Editar transferencia">{title}</button>
              : <p className="font-semibold break-words">{title}</p>}
            {movement.description && <p className="muted break-words">{movement.description}</p>}
            <p className="md:hidden muted">{[date, label, card && entityLabel(card)].filter(Boolean).join(' · ')}</p>
            {included && <p className="muted">Ya está en el total de la tarjeta</p>}
          </div>
        </div>
      </td>
      <td className="max-md:hidden tabular-nums">{date}</td>
      <td className="max-md:hidden"><span className="chip inline-block max-w-full break-words">{label}</span>{card && <p className="muted mt-1 break-words">{entityLabel(card)}</p>}</td>
      <td className={'text-right whitespace-nowrap font-semibold tabular-nums ' + (isIncome ? 'text-positive' : included ? 'text-faint' : '')}>{isIncome ? '+' : '−'}{money(cents)}</td>
    </tr>
  )
}

/** Lo que entra y lo que sale de una cuenta, junto. Los gastos e ingresos se editan en su área; las transferencias, aquí con `onTransfer`. `version` cambia al recargar los datos. */
export function MovementTable({account, accounts, version, onTransfer, onSignedOut}) {
  const search = useTableSearch()
  const {pageSize} = search
  const sorting = {sort: search.sort, onSort: search.sortBy}
  const {menus} = useMenus()
  const {items, page, pages, count, ready, error, goTo} = useSearch(`accounts/${account.id}/movements`,
    {...search.criteria, pageSize}, {version, onSignedOut})
  return (
    <section className="panel ledger-panel">
      <SearchTools search={search} options={searchOptions} title={<h2>Movimientos <span className="chip ml-1">{count}</span></h2>}/>
      {error && <p role="alert" className="text-red-700 px-5 sm:px-6 pb-4">{error}</p>}
      <table className="ledger">
        <colgroup><col/><col className="w-42"/><col className="w-56"/><col className="w-42"/></colgroup>
        <thead><tr>
          <SortHeader column={BY_TITLE} {...sorting}>Concepto</SortHeader>
          <SortHeader column={BY_DATE} {...sorting}>Fecha</SortHeader>
          <SortHeader column={BY_TYPE} {...sorting}>Tipo<span className="ledger-wide"> y tarjeta</span></SortHeader>
          <SortHeader column={BY_AMOUNT} {...sorting} className="text-right">Importe</SortHeader>
        </tr></thead>
        <tbody>{items.map(m => <MovementRow key={[m.isTransfer, m.isIncome, m.id].join('-')} movement={m} cards={account.cards} accounts={accounts} menus={menus}
          onTransfer={() => onTransfer(transferOf(m, account.id))}/>)}</tbody>
      </table>
      {!error && !count && <p className="p-8 text-center muted">{!ready ? 'Cargando movimientos…' : search.searching ? 'No hay movimientos con esta búsqueda.' : 'Esta cuenta aún no tiene movimientos.'}</p>}
      <div className="flex justify-end px-5 py-4 border-t border-line"><Pager {...{page, pages}} onChange={goTo} size={pageSize} onSize={search.setPageSize}/></div>
    </section>
  )
}
