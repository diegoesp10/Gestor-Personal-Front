import React, {useEffect, useId, useRef, useState} from 'react'
import {Trash2, X} from 'lucide-react'
import {CUSTOM_NAME_LENGTH} from '../custom.js'
import {DEFAULT_ICON, icons} from './menus.js'

const errors = {409: 'Ya tienes un menú con ese nombre.'}

/** Alta y edición de un menú propio. Sin `menu.id` es el alta. Se abre al montarse. */
export function MenuDialog({menu, onSave, onDelete, onClose}) {
  const dialog = useRef(null)
  const heading = useId()
  const [name, setName] = useState(menu.name ?? '')
  const [icon, setIcon] = useState(menu.icon ?? DEFAULT_ICON)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { dialog.current.showModal() }, [])

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(errors[e.status] ?? e.message)
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    if (!busy) run(() => onSave(name, icon))
  }

  return (
    <dialog ref={dialog} aria-labelledby={heading} className="ticket-dialog" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="flex items-center justify-between gap-4">
          <h2 id={heading}>{menu.id ? 'Editar menú' : 'Crear menú'}</h2>
          <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Cerrar"><X/></button>
        </div>
        <label className="block mt-4">Nombre
          <input className="field" placeholder="Ej. Gimnasio" required pattern=".*\S.*" maxLength={CUSTOM_NAME_LENGTH} autoComplete="off" autoFocus
            value={name} onChange={e => { setName(e.target.value); setError('') }}/>
        </label>
        <fieldset className="mt-4">
          <legend className="font-semibold text-sm mb-2">Icono</legend>
          <div className="grid grid-cols-6 gap-2">
            {Object.entries(icons).map(([key, {Icon, label}]) => (
              <label key={key} title={label} className="icon-option">
                <input type="radio" name="icon" className="sr-only" aria-label={label} checked={icon === key} onChange={() => setIcon(key)}/><Icon/>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
        {confirming
          ? <div className="mt-5">
            <p className="muted">Se quita el menú «{menu.name}». Sus movimientos no se borran: siguen en la sección de otros.</p>
            <div className="flex gap-2 justify-end mt-3">
              <button type="button" className="btn" disabled={busy} onClick={() => setConfirming(false)}>Volver</button>
              <button type="button" className="btn text-red-700!" disabled={busy} onClick={() => run(onDelete)}><Trash2/>Quitar menú</button>
            </div>
          </div>
          : <div className="flex gap-2 mt-5">
            {menu.id && <button type="button" className="btn text-red-700!" onClick={() => setConfirming(true)}><Trash2/>Quitar</button>}
            <button type="button" className="btn ml-auto" onClick={() => dialog.current.close()}>Cancelar</button>
            <button className="primary" disabled={busy}>{menu.id ? 'Guardar' : 'Crear menú'}</button>
          </div>}
      </form>
    </dialog>
  )
}
