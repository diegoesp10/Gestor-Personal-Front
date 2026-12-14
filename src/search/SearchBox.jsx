import React, {useId, useRef, useState} from 'react'
import {Search} from 'lucide-react'
import {matchTag, MAX_QUERY, tagOf} from './search.js'

/** Buscador por palabras y #tipo. Al escribir # propone los tipos de `options`, [{label, tag?, Icon, color}]. */
export function SearchBox({value, onChange, options}) {
  const list = useId()
  const input = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const term = /(^|\s)(#\S*)$/.exec(value)?.[2]
  const found = open && term ? matchTag(term, options) : []
  const index = Math.min(active, found.length - 1)

  function pick(option) {
    onChange(value.slice(0, value.length - term.length) + tagOf(option) + ' ')
    setOpen(false)
    input.current.focus()
  }

  function onKeyDown(event) {
    if (!found.length) return
    const step = {ArrowDown: 1, ArrowUp: -1}[event.key]
    if (step) setActive((index + step + found.length) % found.length)
    else if (event.key === 'Enter') pick(found[index])
    else if (event.key === 'Escape') setOpen(false)
    else return
    event.preventDefault()
  }

  return (
    <div className="relative flex-1 min-w-52" onBlur={e => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="absolute left-3 top-3 text-faint"/>
      <input ref={input} className="field w-full pl-9!" placeholder="Busca o escribe #tipo" type="search" aria-label="Buscar por palabra o #tipo"
        role="combobox" aria-expanded={found.length > 0} aria-controls={list} aria-autocomplete="list" autoComplete="off" maxLength={MAX_QUERY}
        aria-activedescendant={found.length ? `${list}-${index}` : undefined} value={value} onKeyDown={onKeyDown}
        onChange={e => { onChange(e.target.value); setActive(0); setOpen(true) }}/>
      {found.length > 0 && (
        <ul id={list} role="listbox" aria-label="Tipos" className="suggestions">
          {found.map((option, i) => {
            const {Icon, color} = option
            return (
              <li key={option.value} id={`${list}-${i}`} role="option" aria-selected={i === index} className="select-item"
                data-highlighted={i === index ? '' : undefined} onPointerMove={() => setActive(i)} onPointerDown={e => { e.preventDefault(); pick(option) }}>
                <span className="select-icon" style={{'--tone': color}}><Icon/></span>{tagOf(option)}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
