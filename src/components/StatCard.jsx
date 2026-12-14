import React from 'react'

/** Tarjeta de resumen: un dato con su icono y una nota. */
export function StatCard({label, Icon, color, value, note}) {
  return (
    <article className="panel" style={{'--tone': color}}>
      <div className="flex items-center gap-2"><span className="symbol"><Icon/></span><span className="truncate">{label}</span></div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}
