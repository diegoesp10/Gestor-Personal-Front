import React from 'react'
import {Pencil} from 'lucide-react'

/** Título de la sección. Con `onEdit` añade el botón para cambiarla. */
export function PageTitle({note, title, onEdit, editLabel = 'Editar menú'}) {
  return (
    <div className="min-w-0">
      <p className="muted mb-1 hidden sm:block">{note}</p>
      <div className="flex items-center gap-1">
        <h1 className="break-words min-w-0">{title}</h1>
        {onEdit && <button className="icon-btn text-faint" aria-label={editLabel} title={editLabel} onClick={onEdit}><Pencil/></button>}
      </div>
    </div>
  )
}
