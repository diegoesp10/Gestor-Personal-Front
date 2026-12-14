import React from 'react'
import {X} from 'lucide-react'
import {matchTag, terms} from './search.js'

/** Lo que se está buscando, en etiquetas que se pueden quitar. Sin búsqueda no muestra nada. */
export function ActiveSearch({value, onChange, options}) {
  const parts = terms(value)
  if (!parts.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2 px-5 sm:px-6 pb-4 -mt-1">
      <span className="muted">Filtrando por</span>
      {parts.map((part, i) => {
        const matches = part.startsWith('#') ? matchTag(part, options) : []
        const {Icon, color} = matches.length === 1 ? matches[0] : {}
        return (
          <button key={i} className="search-chip" aria-label={'Quitar ' + part} title="Quitar" onClick={() => onChange(parts.filter((_, n) => n !== i).join(' '))}>
            {Icon && <Icon style={{color}}/>}{matches.length === 1 ? '#' + matches[0].label : part}<X/>
          </button>
        )
      })}
    </div>
  )
}
