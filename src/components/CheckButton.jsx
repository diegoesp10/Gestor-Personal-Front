import React from 'react'
import {Check} from 'lucide-react'

/** Casilla con aspecto de botón: icono, texto y una marca que se rellena al activarla. */
export function CheckButton({label, Icon, checked, onChange}) {
  return (
    <label className="check-button">
      <input type="checkbox" className="sr-only" checked={checked} onChange={e => onChange(e.target.checked)}/>
      <Icon/><span className="truncate">{label}</span><span className="check-mark"><Check/></span>
    </label>
  )
}
