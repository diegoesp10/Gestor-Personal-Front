import React from 'react'
import {Wallet} from 'lucide-react'

const rings = [34, 58, 82, 106]

/** Tarjeta destacada con el total de la página, ya escrito en `value`. */
export function HeroCard({label, Icon = Wallet, value, note, className = ''}) {
  return (
    <article className={'hero ' + className}>
      <div className="flex items-center gap-2.5"><span className="symbol"><Icon/></span>{label}</div>
      <strong>{value}</strong>
      <small>{note}</small>
      <svg className="hero-rings" viewBox="0 0 120 120" aria-hidden="true">{rings.map(r => <circle key={r} cx="120" cy="120" r={r}/>)}</svg>
    </article>
  )
}
