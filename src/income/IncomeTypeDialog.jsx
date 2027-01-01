import React, {useState} from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {cleanName, CUSTOM_NAME_LENGTH} from '../custom.js'
import {IconPicker} from '../menus/IconPicker.jsx'
import {DEFAULT_ICON} from '../menus/menus.js'
import {kinds, kindNamed, OTHER, ownKinds} from './kinds.js'

const errors = {409: 'Ya tienes un tipo con ese nombre.'}
const exists = label => `Ya existe el tipo «${label}».`

/**
 * Alta y edición de un tipo de ingreso propio. Sin `type.id` es el alta. `count` son los ingresos que tiene y `types`, todos los tipos del usuario.
 * `onSave(nombre, icono)` lo guarda y `onDelete(tipo)` lo elimina y pasa sus ingresos al que se elija. Con `onUse`, un nombre que ya existe se puede usar directamente.
 */
export function IncomeTypeDialog({type, count, types, onSave, onDelete, onUse, onClose}) {
  const [name, setName] = useState(type.name ?? '')
  const [icon, setIcon] = useState(type.icon ?? DEFAULT_ICON)
  const [moveTo, setMoveTo] = useState(OTHER)
  const others = types.filter(t => t.id !== type.id)
  const existing = kindNamed(name, others)
  const problem = existing ? exists(existing.label) : ''

  const confirm = <>
    <p className="muted">Se elimina el tipo «{type.name}» y, si tiene menú, también.{count > 0 && ' Sus ingresos no se borran.'}</p>
    {count > 0 && (
      <label className="block mt-4">{count === 1 ? 'Su ingreso pasa a' : `Sus ${count} ingresos pasan a`}
        <select className="field" value={moveTo} onChange={e => setMoveTo(e.target.value)}>
          {[...kinds, ...ownKinds(others)].map(k => <option key={k.value} value={k.value}>{k.label}</option>)}
        </select>
      </label>
    )}
  </>

  return (
    <FormDialog title={type.id ? 'Editar tipo de ingreso' : 'Nuevo tipo de ingreso'} saveLabel={type.id ? 'Guardar' : 'Crear tipo'} errors={errors}
      onSave={() => onSave(cleanName(name), icon)} onDelete={type.id && (() => onDelete(moveTo))} confirm={confirm} onClose={onClose}>
      <label className="block mt-4">Nombre
        <input className="field" placeholder="Ej. Clases particulares" required pattern=".*\S.*" maxLength={CUSTOM_NAME_LENGTH} autoComplete="off"
          // Con un nombre repetido, el navegador no deja enviar el formulario.
          ref={input => input?.setCustomValidity(problem)} aria-invalid={!!existing} value={name} onChange={e => setName(e.target.value)}/>
      </label>
      {existing && <p className="text-sm text-red-700 mt-2 flex flex-wrap items-center gap-x-2" role="status">{problem}
        {onUse && <button type="button" className="font-semibold text-accent-deep" onClick={() => onUse(existing.value)}>Usar ese</button>}
      </p>}
      {count > 0 && <p className="muted mt-2">El cambio se verá también en {count === 1 ? 'su ingreso' : `sus ${count} ingresos`}.</p>}
      <IconPicker value={icon} onChange={setIcon}/>
    </FormDialog>
  )
}
