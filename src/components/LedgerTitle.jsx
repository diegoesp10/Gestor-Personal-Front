import React, {useEffect} from 'react'
import {Plus} from 'lucide-react'

/**
 * Título de una tabla editable, con el botón que abre la fila para añadir. `field` es el id del campo al que se lleva el foco.
 * Si la fila ya está abierta, el botón vuelve a ella sin perder lo escrito. Sin `onAdd` no hay botón.
 */
export function LedgerTitle({count, addLabel, field, adding, onAdd}) {
  useEffect(() => { if (adding) revealField(field) }, [adding])

  return (
    <div className="flex items-center gap-3">
      <h2>Movimientos <span className="chip ml-1">{count}</span></h2>
      {onAdd && <button className="add-entry" aria-expanded={adding} onClick={() => adding ? revealField(field) : onAdd()}><Plus/>{addLabel}</button>}
    </div>
  )
}

/** Lleva a la vista el campo de la fila abierta y lo deja listo para escribir. */
export function revealField(id) {
  const field = document.getElementById(id)
  field?.scrollIntoView({behavior: 'smooth', block: 'center'})
  field?.focus({preventScroll: true})
}
