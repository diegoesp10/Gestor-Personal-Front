import React, {useEffect, useId, useRef, useState} from 'react'
import {Trash2, X} from 'lucide-react'

/**
 * Ventana con un formulario. Se abre al montarse y quien la muestra la quita al terminar.
 * Con `onDelete` ofrece eliminar, y antes de hacerlo enseña `confirm`. Con `steady` mide siempre lo mismo, cambie lo que cambie dentro: se desplaza
 * el contenido y quedan a la vista el título, `header` y los botones. `errors` son los textos de cada código de error.
 */
export function FormDialog({title, saveLabel = 'Guardar', cancelLabel = 'Cancelar', errors, onSave, onDelete, confirm, onClose, steady = false, header, children}) {
  const dialog = useRef(null)
  const heading = useId()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    dialog.current.showModal()
    // Sin esto el foco queda en el botón de cerrar.
    dialog.current.querySelector('input.field')?.focus()
  }, [])

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(errors?.[e.status] ?? e.message)
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (!busy) run(confirming ? onDelete : onSave)
  }

  return (
    <dialog ref={dialog} aria-labelledby={heading} className={'ticket-dialog ' + (steady && !confirming ? 'is-steady' : '')} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="flex items-center justify-between gap-4">
          <h2 id={heading}>{title}</h2>
          <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Cerrar"><X/></button>
        </div>
        {confirming ? <div className="mt-4">{confirm}</div> : <>{header}<div className="dialog-body">{children}</div></>}
        {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
        {confirming
          ? <div className="flex gap-2 justify-end mt-5">
            <button type="button" className="btn" disabled={busy} onClick={() => { setConfirming(false); setError('') }}>Volver</button>
            <button className="btn text-red-700!" disabled={busy}><Trash2/>Eliminar</button>
          </div>
          : <div className="dialog-actions flex gap-2 mt-5">
            {onDelete && <button type="button" className="btn text-red-700!" onClick={() => { setConfirming(true); setError('') }}><Trash2/>Eliminar</button>}
            <button type="button" className="btn ml-auto" onClick={() => dialog.current.close()}>{cancelLabel}</button>
            <button className="primary" disabled={busy}>{saveLabel}</button>
          </div>}
      </form>
    </dialog>
  )
}
