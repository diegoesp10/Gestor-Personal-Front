import React, {useEffect, useState} from 'react'
import {incomeAccounts} from '../accounts/accounts.js'
import {LedgerTitle} from '../components/LedgerTitle.jsx'
import {Pager} from '../components/Pager.jsx'
import {entityLabel, signed} from '../finance.js'
import {BY_AMOUNT, BY_DATE, BY_TITLE, BY_TYPE} from '../search/search.js'
import {SearchTools} from '../search/SearchTools.jsx'
import {SortHeader} from '../search/SortHeader.jsx'
import {LEDGER, markOf, useFocus} from '../search/useFocus.js'
import {useSearch} from '../search/useSearch.js'
import {useTableSearch} from '../search/useTableSearch.js'
import {filterFields, sectionCriteria} from './income.js'
import {IncomeEditor, NEW_INCOME_FIELD} from './IncomeEditor.jsx'
import {IncomeRow} from './IncomeRow.jsx'
import {kinds} from './kinds.js'

/**
 * Tabla de ingresos con alta y edición en línea. Filtra, ordena y pagina el servidor: aquí solo llega lo que se ve.
 * `period` es AAAA, AAAA-MM o vacío, `draft` los valores iniciales de la fila nueva, que solo se ve con `adding`, y `version` cambia al recargar los datos.
 * Con `accountId` solo salen los ingresos de esa cuenta, y `accountFor` dice en cuál suele entrar un tipo.
 * `custom` son los tipos propios y `onNewKind(alElegir)` crea otro. `focus` es lo que se acaba de guardar o de abrir desde otra parte, como lo espera `useFocus`.
 */
export function IncomeLedger({section, period, accounts, accountId, accountFor, draft, adding, onAdding, focus, version, custom, onNewKind, onSave, onSignedOut}) {
  const [editing, setEditing] = useState(null)
  const [year, month] = period.split('-').map(Number)
  const search = useTableSearch({year, month})
  const {pageSize, searching} = search
  const {items, page, pages, count, cents, ready, focused, error, goTo} = useSearch('incomes/search',
    {...search.criteria, ...search.picked, accountId, ...sectionCriteria(section), pageSize}, {version, focus, onSignedOut})
  useFocus({focus, focused, search})
  useEffect(() => { if (focus) setEditing(null) }, [focus])
  const options = [...kinds, ...custom]
  const accountLabels = new Map(accounts.map(a => [a.id, entityLabel(a)]))
  const canAdd = incomeAccounts(accounts).length > 0
  const editor = {custom, accounts, accountFor, onNewKind, onSave: save}
  const sorting = {sort: search.sort, onSort: search.sortBy}

  function changePage(next) {
    setEditing(null)
    goTo(next)
  }

  async function save(id, body) {
    await onSave(id, body)
    setEditing(null)
    search.reset()
  }

  return (
    <section id={LEDGER} className="panel scroll-mt-5 ledger-panel">
      <SearchTools {...{search, options, count}} fields={filterFields(section, custom)}
        title={<LedgerTitle count={count} addLabel="Añadir ingreso" field={NEW_INCOME_FIELD} adding={adding} onAdd={canAdd && (() => onAdding(true))}/>}/>
      {error && <p role="alert" className="text-red-700 px-5 sm:px-6 pb-4">{error}</p>}
      <table className="ledger">
        <colgroup><col/><col className="w-42"/><col className="w-50"/><col className="w-36"/><col className="w-36"/></colgroup>
        <thead><tr>
          <SortHeader column={BY_TITLE} {...sorting}>Concepto</SortHeader>
          <SortHeader column={BY_DATE} {...sorting}>Fecha</SortHeader>
          <SortHeader column={BY_TYPE} {...sorting}>Tipo<span className="ledger-wide"> y cuenta</span></SortHeader>
          <SortHeader column={BY_AMOUNT} {...sorting} className="text-right">Importe<span className="ledger-wide"> neto</span></SortHeader>
          <th aria-label="Acciones"/>
        </tr></thead>
        <tbody>
          {adding && canAdd
            && <IncomeEditor key={accountId} entry={draft} {...editor} onCancel={() => onAdding(false)}/>}
          {items.map(i => i.id === editing
            ? <IncomeEditor key={i.id} entry={i} {...editor} onCancel={() => setEditing(null)}/>
            : <IncomeRow key={i.id} income={i} account={accountLabels.get(i.accountId)} mark={markOf(i.id, focused)} onEdit={() => setEditing(i.id)}/>)}
        </tbody>
      </table>
      {!canAdd && <p className="p-8 text-center muted">Para añadir ingresos, crea antes una cuenta en Cuentas: un banco o tu efectivo.</p>}
      {canAdd && !error && !count && <p className="p-8 text-center muted">{!ready ? 'Cargando movimientos…' : searching ? 'No hay ingresos con esta búsqueda.' : 'No hay ingresos en este periodo.'}</p>}
      <div className="flex flex-wrap justify-between items-center gap-2 px-5 py-4 border-t border-line">
        <p className="muted">{searching ? 'Suma filtrada' : 'Suma'} <b className="text-ink">{signed(cents)}</b></p>
        <Pager {...{page, pages}} onChange={changePage} size={pageSize} onSize={search.setPageSize}/>
      </div>
    </section>
  )
}
