import React, {useEffect, useState} from 'react'
import {Download} from 'lucide-react'
import {inAccount} from '../accounts/accounts.js'
import {methodValue} from '../accounts/methods.js'
import {api, isSignedOut} from '../api.js'
import {categoryOptions} from '../categories.js'
import {LedgerTitle} from '../components/LedgerTitle.jsx'
import {Pager} from '../components/Pager.jsx'
import {Select} from '../components/Select.jsx'
import {ALL, filterCriteria, filterGroups, sectionCriteria, sharedOption} from '../filters.js'
import {exportRows, money} from '../finance.js'
import {DAY, groupKey, groupLabel, MONTH, NONE, YEAR} from '../grouping.js'
import {BY_AMOUNT, BY_DATE, BY_TITLE, BY_TYPE, searchAll} from '../search/search.js'
import {SearchTools} from '../search/SearchTools.jsx'
import {SortHeader} from '../search/SortHeader.jsx'
import {useSearch} from '../search/useSearch.js'
import {useTableSearch} from '../search/useTableSearch.js'
import {ExpenseEditor, NEW_EXPENSE_FIELD} from './ExpenseEditor.jsx'
import {ExpenseRow} from './ExpenseRow.jsx'
import {GroupRow} from './GroupRow.jsx'
import {GroupRows} from './GroupRows.jsx'

const SEARCH = 'expenses/search'
// Nombre de cada agrupación en la API.
const groupBy = {[DAY]: 'Day', [MONTH]: 'Month', [YEAR]: 'Year'}

/**
 * Tabla de gastos, suelta o agrupada por día, mes o año. Filtra, ordena y pagina el servidor: aquí solo llega lo que se ve.
 * Con `accountId` solo salen los gastos de esa cuenta.
 * `draft` son los valores iniciales de la fila nueva, que solo se ve con `adding`; `saved` el último gasto guardado, {id, date}, y `version` cambia al recargar los datos.
 */
export function Ledger({section, accountId, year, month, methods, grouping, filter, onFilter, draft, adding, onAdding, saved, version, custom, onSave, onSignedOut}) {
  const search = useTableSearch({year, month})
  const {pageSize} = search
  const [editing, setEditing] = useState(null)
  const [opened, setOpened] = useState(() => new Set())
  const [notice, setNotice] = useState('')

  const grouped = grouping !== NONE
  const criteria = {...search.criteria, accountId, ...sectionCriteria(section), ...filterCriteria(filter)}
  const source = {version, saved, onSignedOut}
  const {items, page, pages, count, cents, ready, error, goTo} = useSearch(
    grouped ? SEARCH + '/groups' : SEARCH,
    grouped ? {...criteria, by: groupBy[grouping], pageSize} : {...criteria, pageSize},
    source)
  const methodLabels = new Map(methods.map(method => [method.value, method.label]))
  const options = [...categoryOptions, ...custom, sharedOption]
  const sorting = {sort: search.sort, onSort: search.sortBy}

  // Al guardar, abre el grupo donde ha quedado el gasto.
  useEffect(() => {
    if (saved && grouped) setOpened(previous => new Set(previous).add(groupKey(saved, grouping)))
  }, [saved, grouping])

  function changePage(next) {
    setEditing(null)
    goTo(next)
  }

  function toggle(key) {
    const next = new Set(opened)
    if (!next.delete(key)) next.add(key)
    setEditing(null)
    setOpened(next)
  }

  async function save(id, body, receipts) {
    await onSave(id, body, receipts)
    setEditing(null)
    search.clear()
  }

  async function download() {
    setNotice('')
    try {
      exportRows(await searchAll(api, SEARCH, criteria), year, e => methodLabels.get(methodValue(e)) ?? '')
    } catch (e) {
      if (isSignedOut(e)) return onSignedOut()
      setNotice('No se pudo exportar. Inténtalo de nuevo.')
    }
  }

  const expenseRow = e => e.id === editing
    ? <ExpenseEditor key={e.id} entry={e} methods={methods} custom={custom} onSave={save} onCancel={() => setEditing(null)}/>
    : <ExpenseRow key={e.id} expense={e} methodLabels={methodLabels} highlighted={e.id === saved?.id} onEdit={() => setEditing(e.id)}/>

  const groupRow = g => {
    const open = opened.has(g.key)
    return (
      <React.Fragment key={g.key}>
        <GroupRow group={{...g, label: groupLabel(g.key, grouping)}} open={open} onToggle={() => toggle(g.key)}/>
        {open && <GroupRows groupKey={g.key} criteria={criteria} pageSize={pageSize} source={source}>{expenseRow}</GroupRows>}
      </React.Fragment>
    )
  }

  // Hasta que llega la respuesta tras cambiar la agrupación, las filas son todavía de la anterior: no se pintan.
  const visible = items.filter(item => grouped ? item.key && groupKey({date: item.key}, grouping) === item.key : !item.key)
  const message = error || notice

  return (
    <section id="ledger" className="panel scroll-mt-5 ledger-panel">
      <SearchTools {...{search, options}}
        title={<LedgerTitle count={count} addLabel="Añadir gasto" field={NEW_EXPENSE_FIELD} adding={adding} onAdd={methods.length > 0 && (() => onAdding(true))}/>}>
        <Select label="Filtrar movimientos" className="flex-1 min-w-30 sm:w-40 sm:flex-none" value={filter || ALL} groups={filterGroups(inAccount(methods, accountId), custom)}
          onChange={value => onFilter(value === ALL ? '' : value)}/>
        <button className="btn" title="Exportar CSV" aria-label="Exportar CSV" disabled={!count} onClick={download}><Download/><span className="hidden 2xl:inline">CSV</span></button>
      </SearchTools>
      {message && <p role="alert" className="text-red-700 px-5 sm:px-6 pb-4">{message}</p>}
      <table className="ledger">
        <colgroup><col/><col className="w-42"/><col className="w-50"/><col className="w-36"/><col className="w-36"/></colgroup>
        <thead><tr>
          <SortHeader column={BY_TITLE} {...sorting}>Concepto</SortHeader>
          <SortHeader column={BY_DATE} {...sorting}>Fecha</SortHeader>
          <SortHeader column={BY_TYPE} {...sorting}>Categoría<span className="ledger-wide"> y pago</span></SortHeader>
          <SortHeader column={BY_AMOUNT} {...sorting} className="text-right">Importe</SortHeader>
          <th aria-label="Acciones"/>
        </tr></thead>
        <tbody>
          {adding && methods.length > 0
            && <ExpenseEditor key={Object.values(draft).join()} entry={draft} methods={methods} accountId={accountId} custom={custom} onSave={save} onCancel={() => onAdding(false)}/>}
          {visible.map(grouped ? groupRow : expenseRow)}
        </tbody>
      </table>
      {!methods.length && <p className="p-8 text-center muted">Para añadir gastos, crea antes una cuenta en Cuentas.</p>}
      {methods.length > 0 && !error && !count && <p className="p-8 text-center muted">{ready ? 'No hay movimientos con estos filtros.' : 'Cargando movimientos…'}</p>}
      <div className="flex flex-wrap justify-between items-center gap-2 px-5 py-4 border-t border-line">
        <p className="muted">Suma filtrada <b className="text-ink">{money(cents)}</b></p>
        <Pager {...{page, pages}} onChange={changePage} size={pageSize} onSize={search.setPageSize}/>
      </div>
    </section>
  )
}
