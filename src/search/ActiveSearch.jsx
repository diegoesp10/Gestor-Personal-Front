import React from 'react'
import {X} from 'lucide-react'
import {matchTag, terms} from './search.js'

/** Etiquetas de lo escrito en el buscador. Un #tipo reconocido lleva su nombre y su icono. */
export function queryChips(query, options, onChange) {
  const parts = terms(query)
  return parts.map((part, i) => {
    const matches = part.startsWith('#') ? matchTag(part, options) : []
    const {Icon, color} = matches.length === 1 ? matches[0] : {}
    return {key: 'q' + i, label: matches.length === 1 ? '#' + matches[0].label : part, Icon, color, onRemove: () => onChange(parts.filter((_, n) => n !== i).join(' '))}
  })
}

/** Lo que se está buscando, en etiquetas que se pueden quitar: [{key, label, Icon?, color?, onRemove}]. Sin búsqueda no muestra nada. */
export function ActiveSearch({chips, onClear}) {
  if (!chips.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2 px-5 sm:px-6 pb-4 -mt-1">
      <span className="muted">Filtrando por</span>
      {chips.map(({key, label, Icon, color, onRemove}) => (
        <button key={key} className="search-chip" aria-label={'Quitar ' + label} title="Quitar" onClick={onRemove}>
          {Icon && <Icon style={{color}}/>}{label}<X/>
        </button>
      ))}
      {chips.length > 1 && <button className="text-[13px] font-semibold text-accent-deep px-1" onClick={onClear}>Quitar todo</button>}
    </div>
  )
}
