import React, {useState} from 'react'
import {cleanName, customValue, sameName} from '../custom.js'
import {MenuDialog} from './MenuDialog.jsx'
import {iconOf, menusOf} from './menus.js'

/**
 * Menús propios de un área: sus entradas, el diálogo para crearlos y editarlos, y el que está abierto.
 * `taken` son los nombres de serie, que no se pueden repetir, y `options` las categorías propias que ya existen.
 * `menus` y `change` vienen de MenusContext. `onOpen(página)` se llama al guardar, con la página del menú, y al eliminar, sin ella.
 */
export function useCustomMenus(area, {menus, change, page, taken, options, onOpen}) {
  // null cerrado, {} menú nuevo, o el menú que se edita.
  const [editing, setEditing] = useState(null)
  const own = menusOf(menus, area)

  async function save(text, icon) {
    let name = cleanName(text)
    if (taken.some(t => sameName(t, name))) throw new Error('Ese nombre ya lo usa otra sección o categoría.')
    // Si la categoría ya existe, el menú adopta su nombre exacto y muestra lo que ya tiene.
    const existing = options.find(o => sameName(o.label, name))
    if (existing && !sameName(existing.label, editing.name ?? '')) name = existing.label
    await change('menus' + (editing.id ? '/' + editing.id : ''), editing.id ? 'PUT' : 'POST', {area, name, icon})
    await onOpen(customValue(name))
    setEditing(null)
  }

  async function remove() {
    await change('menus/' + editing.id, 'DELETE')
    await onOpen()
    setEditing(null)
  }

  return {
    pages: own.map((m, i) => ({id: customValue(m.name), label: m.name, Icon: iconOf(m), heading: i ? undefined : 'Mis menús'})),
    current: own.find(m => customValue(m.name) === page),
    add: () => setEditing({}),
    edit: setEditing,
    dialog: editing && <MenuDialog menu={editing} onSave={save} onDelete={remove} onClose={() => setEditing(null)}/>,
  }
}
