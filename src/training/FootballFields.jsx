import React from 'react'
import {footballKinds, MATCH} from './kinds.js'
import {NumberField} from './NumberField.jsx'

/** Datos de fútbol. En un entrenamiento no se apuntan goles. */
export function FootballFields({value, onChange}) {
  const change = values => onChange({...value, ...values})
  return <>
    <div role="radiogroup" aria-label="Tipo de sesión de fútbol" className="grid grid-cols-2 gap-2 mt-4">
      {footballKinds.map(({value: kind, label}) => (
        <label key={kind} className="icon-option">
          <input type="radio" name="football" className="sr-only" checked={value.kind === kind} onChange={() => change(kind === MATCH ? {kind} : {kind, goals: '', assists: ''})}/>{label}
        </label>
      ))}
    </div>
    {value.kind === MATCH && (
      <div className="grid grid-cols-2 gap-3 mt-4">
        <NumberField label="Goles" min={0} max={99} placeholder="0" value={value.goals} onChange={goals => change({goals})}/>
        <NumberField label="Asistencias" min={0} max={99} placeholder="0" value={value.assists} onChange={assists => change({assists})}/>
      </div>
    )}
  </>
}
