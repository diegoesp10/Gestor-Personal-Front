import React from 'react'
import {Dumbbell, PiggyBank} from 'lucide-react'
import {FINANCE, TRAINING} from './AreaSwitch.jsx'

const spaces = [
  {value: FINANCE, label: 'Finanzas', Icon: PiggyBank},
  {value: TRAINING, label: 'Entrenamientos', Icon: Dumbbell},
]

/** Cambio entre los dos espacios de la aplicación. En escritorio se ven los nombres; en la cabecera del móvil, solo los iconos. */
export function SpaceSwitch({area, onChange}) {
  return (
    <div role="group" aria-label="Espacio" className="space-switch">
      {spaces.map(({value, label, Icon}) => (
        <button key={value} aria-pressed={(area === TRAINING) === (value === TRAINING)} title={label} onClick={() => onChange(value)}>
          <Icon/><span className="max-lg:sr-only">{label}</span>
        </button>
      ))}
    </div>
  )
}
