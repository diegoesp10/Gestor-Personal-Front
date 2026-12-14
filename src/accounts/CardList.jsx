import React from 'react'
import {CreditCard, Pencil, Plus} from 'lucide-react'
import {entityLabel} from '../finance.js'
import {BANK} from './accounts.js'

/** Tarjetas asociadas a una cuenta. Solo los bancos pueden tener nuevas. */
export function CardList({account, onEdit}) {
  if (account.kind !== BANK && !account.cards.length) return null
  return (
    <ul className="grid gap-2">
      {account.cards.map(card => (
        <li key={card.id} className="flex items-center gap-3 rounded-2xl bg-wash pl-3 pr-1 py-1">
          <CreditCard className="shrink-0 text-accent"/><span className="min-w-0 break-words font-medium">{entityLabel(card)}</span>
          <button className="icon-btn ml-auto text-faint" aria-label={'Editar ' + card.name} title="Editar tarjeta" onClick={() => onEdit(card)}><Pencil/></button>
        </li>
      ))}
      {account.kind === BANK && <li><button className="flex items-center gap-2 py-1.5 px-3 font-semibold text-[13px] text-accent-deep" onClick={() => onEdit({accountId: account.id})}><Plus/>Añadir tarjeta</button></li>}
    </ul>
  )
}
