import React, {useState} from 'react'
import {useMenus} from '../menus/MenusContext.js'
import {IncomeTypeDialog} from './IncomeTypeDialog.jsx'
import {IncomeTypesDialog} from './IncomeTypesDialog.jsx'

const ROUTE = 'income-types'

/**
 * Ventanas de los tipos de ingreso propios. `manage()` abre la lista, para crearlos, cambiarlos y eliminarlos, y `create(alElegir)`
 * va directa al alta y avisa con el valor del tipo creado. `incomes` son todos los ingresos, para saber cuántos tiene cada tipo.
 * `onChange(antes, después)` se llama al cambiar o eliminar un tipo; eliminado, el segundo es null.
 */
export function useIncomeTypes({incomes, onChange}) {
  const {types, change} = useMenus()
  const [listing, setListing] = useState(false)
  // null cerrado, o {type, onPick?}: el tipo que se edita, vacío si es nuevo.
  const [editing, setEditing] = useState(null)
  const close = () => setEditing(null)
  const countOf = type => incomes.filter(i => i.kind === type.kind).length

  async function save(name, icon) {
    const {type, onPick} = editing
    const saved = await change(ROUTE + (type.id ? '/' + type.id : ''), type.id ? 'PUT' : 'POST', {name, icon})
    if (type.id) await onChange(type, {...type, name, icon})
    onPick?.(saved.kind)
    close()
  }

  async function remove(moveTo) {
    await change(`${ROUTE}/${editing.type.id}?moveTo=${encodeURIComponent(moveTo)}`, 'DELETE')
    await onChange(editing.type, null)
    close()
  }

  function use(kind) {
    editing.onPick(kind)
    close()
  }

  return {
    manage: () => setListing(true),
    create: onPick => setEditing({type: {}, onPick}),
    dialog: editing
      ? <IncomeTypeDialog type={editing.type} count={countOf(editing.type)} types={types} onSave={save} onDelete={remove} onUse={editing.onPick && use} onClose={close}/>
      : listing && <IncomeTypesDialog {...{types, countOf}} onAdd={() => setEditing({type: {}})} onEdit={type => setEditing({type})} onClose={() => setListing(false)}/>,
  }
}
