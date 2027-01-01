import React from 'react'
import {icons} from './menus.js'

/** Iconos entre los que elegir el de un menú o un tipo. `value` es su clave. */
export function IconPicker({value, onChange}) {
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold text-sm mb-2">Icono</legend>
      <div className="grid grid-cols-6 gap-2">
        {Object.entries(icons).map(([key, {Icon, label}]) => (
          <label key={key} title={label} className="icon-option">
            <input type="radio" name="icon" className="sr-only" aria-label={label} checked={value === key} onChange={() => onChange(key)}/><Icon/>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
