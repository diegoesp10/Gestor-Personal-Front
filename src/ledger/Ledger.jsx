import React, {useEffect, useState} from 'react'
import {ChevronLeft, ChevronRight, Download, Layers, Search} from 'lucide-react'
import {Select} from '../components/Select.jsx'
import {optionGroups, optionOf} from '../categories.js'
import {exportRows, money, total} from '../finance.js'
import {groupKey, groupRows, NONE} from '../grouping.js'
import {ExpenseEditor} from './ExpenseEditor.jsx'
import {ExpenseRow} from './ExpenseRow.jsx'
import {GroupRow} from './GroupRow.jsx'

const PAGE_SIZE = 8
const GROUPS_PER_PAGE = 12
const ALL = 'Todas'
const BREAKDOWNS = 'Desgloses'

const all = {options: [{value: ALL, label: ALL}]}
const breakdowns = {options: [{value: BREAKDOWNS, label: BREAKDOWNS, Icon: Layers, color: '#6a718b'}]}

export const matchesFilter = (expense, filter) =>
  !filter || filter === optionOf(expense) || (filter === BREAKDOWNS && expense.included)

/**
 * Tabla de gastos, suelta o agrupada por día, mes o año.
 * `draft` son los valores iniciales de la fila nueva y `savedId` el último gasto guardado.
 */
export function Ledger({rows, half, year, cards, grouping, filter, onFilter, draft, savedId, onSave}) {
  const [query, setQuery] = useState('')
  const [offset, setOffset] = useState(0)
  const [editing, setEditing] = useState(null)
  const [opened, setOpened] = useState(() => new Set())

  const categoryGroups = optionGroups(cards)
  const options = categoryGroups.flatMap(g => g.options)
  const labels = new Map(options.map(o => [o.value, o.label]))
  const grouped = grouping !== NONE
  const text = query.trim().toLowerCase()
  const matchesText = e => [e.title, e.description, e.category, labels.get(optionOf(e))].join(' ').toLowerCase().includes(text)
  const selected = rows.filter(e => matchesFilter(e, filter) && matchesText(e))
  const items = grouped ? groupRows(selected, grouping) : selected
  const pageSize = grouped ? GROUPS_PER_PAGE : PAGE_SIZE
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const page = Math.min(offset, pages - 1)
  const visible = items.slice(page * pageSize, (page + 1) * pageSize)

  // Al guardar, salta a donde ha quedado el gasto y abre su grupo.
  useEffect(() => {
    const saved = selected.find(e => e.id === savedId)
    if (!saved) return
    const key = grouped && groupKey(saved, grouping)
    const index = grouped ? items.findIndex(g => g.key === key) : items.indexOf(saved)
    setOffset(Math.floor(index / pageSize))
    if (grouped) setOpened(previous => new Set(previous).add(key))
  }, [savedId, rows.length])

  function goTo(next) {
    setEditing(null)
    setOffset(next)
  }

  function toggle(key) {
    const next = new Set(opened)
    if (!next.delete(key)) next.add(key)
    setEditing(null)
    setOpened(next)
  }

  async function save(id, body) {
    await onSave(id, body)
    setEditing(null)
    setQuery('')
  }

  const expenseRow = e => e.id === editing
    ? <ExpenseEditor key={e.id} entry={e} half={half} categoryGroups={categoryGroups} onSave={save} onCancel={() => setEditing(null)}/>
    : <ExpenseRow key={e.id} expense={e} half={half} options={options} highlighted={e.id === savedId} onEdit={() => setEditing(e.id)}/>

  const groupRow = g => {
    const open = opened.has(g.key)
    return (
      <React.Fragment key={g.key}>
        <GroupRow group={g} half={half} open={open} onToggle={() => toggle(g.key)}/>
        {open && g.rows.map(expenseRow)}
      </React.Fragment>
    )
  }

  return (
    <section id="ledger" className="panel scroll-mt-5">
      <div className="flex flex-wrap justify-between gap-3 items-center p-5 sm:px-6">
        <h2>Movimientos <span className="chip ml-1">{selected.length}</span></h2>
        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
          <div className="relative flex-1 min-w-24">
            <Search className="absolute left-3 top-3 text-slate-400"/>
            <input className="field w-full pl-9!" placeholder="Buscar" type="search" aria-label="Buscar" value={query}
              onChange={e => { setQuery(e.target.value); goTo(0) }}/>
          </div>
          <Select label="Filtrar categoría" className="w-30 sm:w-46" value={filter || ALL} groups={[all, ...categoryGroups, breakdowns]}
            onChange={value => onFilter(value === ALL ? '' : value)}/>
          <button className="btn" title="Exportar CSV" aria-label="Exportar CSV" disabled={!selected.length}
            onClick={() => exportRows(selected, half, year, cards)}><Download/><span className="hidden sm:inline">CSV</span></button>
        </div>
      </div>
      <table className="ledger">
        <colgroup><col/><col className="w-42"/><col className="w-50"/><col className="w-36"/><col className="w-36"/></colgroup>
        <thead><tr><th>Concepto</th><th>Fecha</th><th>Categoría</th><th className="text-right">Importe</th><th aria-label="Acciones"/></tr></thead>
        <tbody>
          <ExpenseEditor entry={draft} half={half} categoryGroups={categoryGroups} onSave={save}/>
          {visible.map(grouped ? groupRow : expenseRow)}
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
