import React, {useEffect, useId, useRef, useState} from 'react'
import {Trash2, X} from 'lucide-react'
import {TypePicker} from '../components/TypePicker.jsx'
import {CUSTOM_NAME_LENGTH, sameName} from '../custom.js'
import {IconPicker} from './IconPicker.jsx'
import {DEFAULT_ICON} from './menus.js'

const errors = {409: 'Ya tienes un menú con ese nombre.'}

/**
 * Alta y edición de un menú propio. Sin `menu.id` es el alta. Se abre al montarse.
 * `suggestions` son los tipos que ya existen y aún no tienen menú. Con `fixedName` solo se puede cambiar el icono.
 */
export function MenuDialog({menu, suggestions, fixedName, onSave, onDelete, onClose}) {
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

  function choose(value) {
    const type = suggestions.find(s => s.value === value)
    setName(type.label)
    if (type.icon) setIcon(type.icon)
    setError('')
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
            readOnly={fixedName} value={name} onChange={e => { setName(e.target.value); setError('') }}/>
        </label>
        {fixedName && <p className="muted mt-2">Es un tipo de la aplicación: solo puedes cambiar su icono.</p>}
        {suggestions.length > 0 && <div className="mt-4">
          <p className="font-semibold text-sm mb-2">O elige uno que ya existe</p>
          <TypePicker label="Tipos que ya existen" options={suggestions} value={suggestions.find(s => sameName(s.label, name))?.value} onChange={choose}/>
        </div>}
        <IconPicker value={icon} onChange={setIcon}/>
        {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
        {confirming
          ? <div className="mt-5">
            <p className="muted">Se quita el menú «{menu.name}». Sus movimientos no se borran: siguen en las demás secciones.</p>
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
