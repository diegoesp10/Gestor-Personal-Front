import React from 'react'
import {ArrowUpRight} from 'lucide-react'

/** Tarjeta de resumen: un dato con su icono y una nota. Con `onOpen` se puede pulsar entera, y `openLabel` dice a dónde lleva. */
export function StatCard({label, Icon, color, value, note, onOpen, openLabel}) {
  return (
    <article className={'panel ' + (onOpen ? 'cursor-pointer hover:bg-accent-wash' : '')} style={{'--tone': color}} onClick={onOpen || undefined}>
      <div className="flex items-center gap-2"><span className="symbol"><Icon/></span><span className="truncate">{label}</span>{onOpen && <button className="ml-auto text-faint" aria-label={openLabel} title={openLabel}><ArrowUpRight/></button>}</div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}
