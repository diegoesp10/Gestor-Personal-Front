import React, {useEffect, useId, useRef} from 'react'
import {Pencil, Plus, X} from 'lucide-react'
import {kinds, ownKinds} from './kinds.js'

const countLabel = n => !n ? 'Sin ingresos' : n === 1 ? '1 ingreso' : `${n} ingresos`

/** Los tipos de ingreso: los propios, que se pueden cambiar con `onEdit(tipo)`, y los de serie. `countOf(tipo)` dice cuántos ingresos tiene. `onAdd` crea uno nuevo. */
export function IncomeTypesDialog({types, countOf, onAdd, onEdit, onClose}) {
  const dialog = useRef(null)
  const heading = useId()
  const own = ownKinds(types)
  useEffect(() => { dialog.current.showModal() }, [])

  return (
    <dialog ref={dialog} aria-labelledby={heading} className="ticket-dialog" onClose={onClose}>
      <div className="flex items-center justify-between gap-4">
        <h2 id={heading}>Tipos de ingreso</h2>
        <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Cerrar"><X/></button>
      </div>
      <h3 className="filter-label mt-4">Mis tipos</h3>
      {own.length
        ? <ul className="-mx-2">
          {own.map(({value, label, Icon, color}, i) => (
            <li key={value}>
              <button type="button" className="w-full flex items-center gap-3 px-2 py-2 rounded-2xl text-left hover:bg-accent-wash" aria-label={`Editar «${label}»`} onClick={() => onEdit(types[i])}>
                <span className="symbol" style={{'--tone': color}}><Icon/></span>
                <span className="min-w-0 grow"><b className="block font-semibold break-words">{label}</b><span className="muted">{countLabel(countOf(types[i]))}</span></span>
                <Pencil className="shrink-0 text-faint"/>
              </button>
            </li>
          ))}
        </ul>
        : <p className="muted">Aún no has creado ninguno.</p>}
      <button type="button" className="ticket-picker py-3.5! flex-row! justify-center font-semibold" onClick={onAdd}><Plus/>Nuevo tipo</button>
      <h3 className="filter-label mt-5">De la aplicación</h3>
      <ul className="flex flex-wrap gap-2">
        {kinds.map(({value, label, Icon, color}) => (
          <li key={value} className="inline-flex items-center gap-2 pr-3.5 rounded-full bg-paper text-[13px] font-medium"><span className="select-icon" style={{'--tone': color}}><Icon/></span>{label}</li>
        ))}
      </ul>
      <p className="muted mt-2">Estos no se pueden cambiar ni repetir.</p>
    </dialog>
  )
}
