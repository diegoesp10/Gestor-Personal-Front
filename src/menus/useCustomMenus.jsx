import React, {useState} from 'react'
import {cleanName, customName, customValue, isTypeSection, sameName} from '../custom.js'
import {MenuDialog} from './MenuDialog.jsx'
import {iconOf, menusOf} from './menus.js'

/**
 * Menús propios de un área: sus entradas, el diálogo para crearlos y editarlos, y el que está abierto con su título.
 * `taken` son los nombres de las secciones fijas, que no se pueden repetir; `types`, los tipos de serie que pueden tener menú,
 * con la clave de su icono en `icon`, y `options`, las categorías propias que ya existen.
 * `menus` y `change` vienen de MenusContext. `onOpen(página)` se llama al guardar, con la página del menú, y al eliminar, sin ella.
 */
export function useCustomMenus(area, {menus, change, page, taken, types, options, onOpen}) {
  // null cerrado, {} menú nuevo, o el menú que se edita.
  const [editing, setEditing] = useState(null)
  const own = menusOf(menus, area)
  const existing = [...types, ...options]

  async function save(text, icon) {
    let name = cleanName(text)
    if (taken.some(t => sameName(t, name))) throw new Error('Ya hay una sección para eso en el menú.')
    // Si el tipo ya existe, el menú adopta su nombre exacto y muestra lo que ya tiene.
    const same = existing.find(o => sameName(o.label, name))
    if (same && !sameName(same.label, editing.name ?? '')) name = same.label
    await change('menus' + (editing.id ? '/' + editing.id : ''), editing.id ? 'PUT' : 'POST', {area, name, icon})
    await onOpen(types.includes(same) ? same.value : customValue(name))
    setEditing(null)
  }

  async function remove() {
    await change('menus/' + editing.id, 'DELETE')
    await onOpen()
    setEditing(null)
  }

  return {
    pages: own.map((m, i) => ({id: m.category, label: m.name, Icon: iconOf(m), heading: i ? undefined : 'Mis menús'})),
    current: own.find(m => m.category === page),
    title: isTypeSection(page) ? existing.find(o => o.value === page)?.label ?? customName(page) : undefined,
    add: () => setEditing({}),
    edit: setEditing,
    dialog: editing && <MenuDialog menu={editing} fixedName={types.some(t => t.value === editing.category)}
      suggestions={editing.id ? [] : existing.filter(o => !own.some(m => m.category === o.value))}
      onSave={save} onDelete={remove} onClose={() => setEditing(null)}/>,
  }
}
