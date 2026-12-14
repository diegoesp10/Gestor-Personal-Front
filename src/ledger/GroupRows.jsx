import React from 'react'
import {Pager} from '../components/Pager.jsx'
import {useSearch} from '../search/useSearch.js'

/** Movimientos de un grupo abierto. Se piden al abrirlo, por páginas. `groupKey` es AAAA, AAAA-MM o AAAA-MM-DD. */
export function GroupRows({groupKey, criteria, pageSize, source, children}) {
  const [year, month, day] = groupKey.split('-').map(Number)
  const {items, page, pages, error, ready, goTo} = useSearch('expenses/search',
    {...criteria, year, month: month ?? criteria.month, day, pageSize}, source)
  return <>
    {items.map(children)}
    {(error || !ready || pages > 1) && (
      <tr><td colSpan={5}>
        {error ? <p role="alert" className="text-red-700">{error}</p>
          : ready ? <div className="flex justify-end"><Pager {...{page, pages}} onChange={goTo}/></div>
            : <span className="muted">Cargando…</span>}
      </td></tr>
    )}
  </>
}
