import React from 'react'
import {TypePicker} from '../components/TypePicker.jsx'
import {AmountRange} from './AmountRange.jsx'
import {DateRange} from './DateRange.jsx'
import {togglePick} from './filters.js'
import {FilterField} from './FilterField.jsx'

/**
 * Filtros de una tabla: fechas, importes y los campos de opciones de `fields`, como los describe `filters.js`. Se aplican al cambiarlos.
 * `found` es el texto de lo encontrado, `onClear` los quita todos y `onClose` cierra el panel.
 */
export function FilterPanel({id, search, fields, picked, onPick, active, found, onClear, onClose}) {
  return (
    <section id={id} className="filter-panel" aria-label="Filtros">
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-5">
        <DateRange value={search.range} error={search.rangeError} onChange={search.setRange}/>
        <AmountRange value={search.amounts} error={search.amountError} onChange={search.setAmounts}/>
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-5">
        {fields.map(field => (
          <FilterField key={field.key} label={field.label}>
            <TypePicker className="is-compact" label={field.label} options={field.options} value={picked[field.key] ?? []} onChange={value => onPick(togglePick(picked, field, value))}/>
          </FilterField>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-line">
        <button type="button" className="btn" disabled={!active} onClick={onClear}>Quitar filtros</button>
        <button type="button" className="primary max-sm:grow" onClick={onClose}>{found}</button>
      </div>
    </section>
  )
}
