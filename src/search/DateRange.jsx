import React from 'react'
import {RangeField} from './RangeField.jsx'
import {MAX_DATE, MIN_DATE} from './search.js'

/** Fechas entre las que se busca, las dos incluidas. Cualquiera puede quedar vacía. */
export function DateRange({value, error, onChange}) {
  return (
    <RangeField label="Fechas" keys={['from', 'to']} error={error}>
      {(key, label) => (
        <label className="filter-input">{label}
          <input type="date" className="field" min={MIN_DATE} max={MAX_DATE} value={value[key]} onChange={e => onChange({...value, [key]: e.target.value})}/>
        </label>
      )}
    </RangeField>
  )
}
