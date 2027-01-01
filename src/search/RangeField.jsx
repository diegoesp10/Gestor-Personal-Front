import React from 'react'
import {FilterField} from './FilterField.jsx'

/** Dos campos, «desde» y «hasta», uno al lado del otro. `children(clave, nombre)` pinta cada uno. */
export function RangeField({label, keys, error, footer, children}) {
  return (
    <FilterField label={label}>
      <div className="grid grid-cols-2 gap-2">
        {keys.map((key, i) => <div key={key} className="min-w-0">{children(key, i ? 'Hasta' : 'Desde')}</div>)}
      </div>
      {error && <p role="alert" className="text-red-700 text-xs mt-2">{error}</p>}
      {footer}
    </FilterField>
  )
}
