import React, {useState} from 'react'
import {Check, Plus, Trash2, X} from 'lucide-react'

/** Formulario y botones de una fila editable. Los campos se enlazan con él por su `id`. Borrar pide confirmación. */
export function EditorActions({id, isNew, addLabel, busy, onSubmit, onDelete, onCancel}) {
  const [deleting, setDeleting] = useState(false)
  return (
    <form id={id} onSubmit={onSubmit} className="flex items-center justify-end gap-1">
      {deleting ? <>
        <button type="button" autoFocus className="icon-btn" aria-label="No eliminar" title="No eliminar" onClick={() => setDeleting(false)}><X/></button>
        <button type="button" className="btn text-red-700 border-red-200!" disabled={busy} onClick={onDelete}>Eliminar</button>
      </> : isNew ? <>
        <button type="button" disabled={busy} className="icon-btn" aria-label="Cerrar" title="Cerrar (Esc)" onClick={onCancel}><X/></button>
        <button className="primary px-3!" disabled={busy} aria-label={addLabel} title="Añadir (Intro)"><Plus/><span className="md:hidden">Añadir</span></button>
      </> : <>
        <button type="button" disabled={busy} className="icon-btn text-red-700" aria-label="Eliminar" title="Eliminar" onClick={() => setDeleting(true)}><Trash2/></button>
        <button type="button" disabled={busy} className="icon-btn" aria-label="Cancelar" title="Cancelar (Esc)" onClick={onCancel}><X/></button>
        <button className="icon-btn bg-accent! text-white" disabled={busy} aria-label="Guardar" title="Guardar (Intro)"><Check/></button>
      </>}
    </form>
  )
}
