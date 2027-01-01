import React from 'react'
import {Pager} from '../components/Pager.jsx'
import {useOpenedRow} from '../search/useFocus.js'
import {useSearch} from '../search/useSearch.js'

/** Movimientos de un grupo abierto. Se piden al abrirlo, por páginas. `groupKey` es AAAA, AAAA-MM o AAAA-MM-DD
 * y `children`, la función que pinta cada uno, con el que se ha guardado o abierto si está entre ellos. */
export function GroupRows({groupKey, criteria, pageSize, source, children}) {
  const [year, month, day] = groupKey.split('-').map(Number)
  const {items, page, pages, error, ready, focused, goTo} = useSearch('expenses/search',
    {...criteria, year, month: month ?? criteria.month, day, pageSize}, source)
  useOpenedRow(focused)
  return <>
    {items.map(item => children(item, focused))}
    {(error || !ready || pages > 1) && (
      <tr><td colSpan={5}>
        {error ? <p role="alert" className="text-red-700">{error}</p>
          : ready ? <div className="flex justify-end"><Pager {...{page, pages}} onChange={goTo}/></div>
            : <span className="muted">Cargando…</span>}
      </td></tr>
    )}
  </>
}
