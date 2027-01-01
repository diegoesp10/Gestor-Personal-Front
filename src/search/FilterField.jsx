import React from 'react'

/** Grupo de un filtro, con su nombre encima. */
export function FilterField({label, children}) {
  return <fieldset className="min-w-0"><legend className="filter-label">{label}</legend>{children}</fieldset>
}
