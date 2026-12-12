import React, {useEffect, useState} from 'react'
import {ChevronLeft, ChevronRight, Download, Layers, Search} from 'lucide-react'
import {Select} from '../components/Select.jsx'
import {categoryGroups} from '../categories.js'
import {exportRows, money, total} from '../finance.js'
import {ExpenseEditor} from './ExpenseEditor.jsx'
import {ExpenseRow} from './ExpenseRow.jsx'

const PAGE_SIZE = 8
const ALL = 'Todas'
export const BREAKDOWNS = 'Desgloses'

const filterGroups = [
  {options: [{value: ALL, label: ALL}]},
  ...categoryGroups,
  {options: [{value: BREAKDOWNS, label: BREAKDOWNS, Icon: Layers, color: '#6a718b'}]},
]

export const matchesCategory = (expense, category) =>
  !category || category === expense.category || (category === BREAKDOWNS && expense.included)

/** Tabla de gastos. `draft` son los valores iniciales de la fila nueva y `savedId` el último gasto guardado. */
export function Ledger({rows, half, year, category, onFilter, draft, savedId, onSave}) {
  const [query, setQuery] = useState('')
  const [offset, setOffset] = useState(0)
  const [editing, setEditing] = useState(null)

  const text = query.trim().toLowerCase()
  const selected = rows.filter(e => matchesCategory(e, category) && `${e.title} ${e.category}`.toLowerCase().includes(text))
  const pages = Math.max(1, Math.ceil(selected.length / PAGE_SIZE))
  const page = Math.min(offset, pages - 1)
  const visible = selected.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  // Al guardar, salta a la página donde ha quedado el gasto.
  useEffect(() => {
    const index = selected.findIndex(e => e.id === savedId)
    if (index >= 0) setOffset(Math.floor(index / PAGE_SIZE))
  }, [savedId, rows.length])

  function goTo(next) {
    setEditing(null)
    setOffset(next)
  }

  async function save(id, body) {
    await onSave(id, body)
    setEditing(null)
    setQuery('')
  }

  return (
    <section id="ledger" className="panel scroll-mt-5">
      <div className="flex flex-wrap justify-between gap-3 items-center p-5 sm:px-6">
        <h2>Movimientos <span className="chip ml-1">{selected.length}</span></h2>
        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
          <div className="relative flex-1 min-w-28">
            <Search className="absolute left-3 top-3 text-slate-400"/>
            <input className="field w-full pl-9!" placeholder="Buscar" type="search" aria-label="Buscar" value={query}
              onChange={e => { setQuery(e.target.value); goTo(0) }}/>
          </div>
          <Select label="Filtrar categoría" className="w-32 sm:w-38" value={category || ALL} groups={filterGroups}
            onChange={value => onFilter(value === ALL ? '' : value)}/>
          <button className="btn" title="Exportar CSV" aria-label="Exportar CSV" disabled={!selected.length}
            onClick={() => exportRows(selected, half, year)}><Download/><span className="hidden sm:inline">CSV</span></button>
        </div>
      </div>
      <table className="ledger">
        <colgroup><col/><col className="w-42"/><col className="w-46"/><col className="w-36"/><col className="w-36"/></colgroup>
        <thead><tr><th>Concepto</th><th>Fecha</th><th>Categoría</th><th className="text-right">Importe</th><th aria-label="Acciones"/></tr></thead>
        <tbody>
          <ExpenseEditor entry={draft} half={half} onSave={save}/>
          {visible.map(e => e.id === editing
            ? <ExpenseEditor key={e.id} entry={e} half={half} onSave={save} onCancel={() => setEditing(null)}/>
            : <ExpenseRow key={e.id} expense={e} half={half} highlighted={e.id === savedId} onEdit={() => setEditing(e.id)}/>)}
        </tbody>
      </table>
      {!selected.length && <p className="p-8 text-center muted">No hay movimientos con estos filtros.</p>}
      <div className="flex justify-between items-center gap-2 px-5 py-4 border-t border-[#edf0f7]">
        <p className="muted">Suma filtrada <b className="text-slate-900">{money(total(selected, half))}</b></p>
        <div className="flex items-center gap-2">
          <button aria-label="Anterior" className="btn" disabled={page === 0} onClick={() => goTo(page - 1)}><ChevronLeft/></button>
          <small>{page + 1} / {pages}</small>
          <button aria-label="Siguiente" className="btn" disabled={page + 1 >= pages} onClick={() => goTo(page + 1)}><ChevronRight/></button>
        </div>
      </div>
    </section>
  )
}
