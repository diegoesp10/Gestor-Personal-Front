import React from 'react'
import {Wallet} from 'lucide-react'
import {money} from '../finance.js'

const rings = [34, 58, 82, 106]

/** Tarjeta destacada con el total de la página. Con `value` muestra ese texto en lugar del importe. */
export function HeroCard({label, cents, value, note, className = ''}) {
  return (
    <article className={'hero ' + className}>
      <div className="flex items-center gap-2.5"><span className="symbol"><Wallet/></span>{label}</div>
      <strong>{value ?? money(cents)}</strong>
      <small>{note}</small>
      <svg className="hero-rings" viewBox="0 0 120 120" aria-hidden="true">{rings.map(r => <circle key={r} cx="120" cy="120" r={r}/>)}</svg>
    </article>
  )
}
