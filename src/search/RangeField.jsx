import React from 'react'
import {FilterField} from './FilterField.jsx'

/**
 * Dos campos, «desde» y «hasta», uno al lado del otro. `children(clave, nombre)` pinta cada uno y `row` es la referencia de los dos juntos.
 * `presets` son los valores habituales: [{label, active, onPick}].
 */
export function RangeField({label, keys, row, error, presets, children}) {
  return (
    <FilterField label={label}>
      <div ref={row} className="grid grid-cols-2 gap-2">
        {keys.map((key, i) => <div key={key} className="min-w-0">{children(key, i ? 'Hasta' : 'Desde')}</div>)}
      </div>
      {error && <p role="alert" className="text-red-700 text-xs mt-2">{error}</p>}
      <div className="type-picker is-compact is-plain mt-3" role="group" aria-label={label + ' habituales'}>
        {presets.map(({label, active, onPick}) => <button key={label} type="button" aria-pressed={active} onClick={onPick}>{label}</button>)}
      </div>
    </FilterField>
  )
}
