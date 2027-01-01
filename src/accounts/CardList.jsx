import React from 'react'
import {CreditCard, Pencil, Plus} from 'lucide-react'
import {entityLabel, formatDate, spent} from '../finance.js'
import {BANK} from './accounts.js'
import {cardKinds} from './cards.js'

/** Tarjetas asociadas a una cuenta, con lo que llevan gastado las de crédito hasta su próximo cobro. Solo los bancos pueden tener nuevas. */
export function CardList({account, onEdit}) {
  if (account.kind !== BANK && !account.cards.length) return null
  return (
    <ul className="grid gap-2">
      {account.cards.map(card => (
        <li key={card.id} className="flex items-center gap-3 rounded-2xl bg-wash pl-3 pr-1 py-1">
          <CreditCard className="shrink-0 text-accent"/>
          <div className="min-w-0 py-1">
            <p className="break-words font-medium">{entityLabel(card)}</p>
            <p className="muted">{card.nextCharge ? <>Llevas <strong className="font-semibold text-ink tabular-nums">{spent(card.nextCharge.cents)}</strong> · se cobra el {formatDate(card.nextCharge.date)}</> : cardKinds[card.kind].short}</p>
          </div>
          <button className="icon-btn ml-auto text-faint" aria-label={'Editar ' + card.name} title="Editar tarjeta" onClick={() => onEdit(card)}><Pencil/></button>
        </li>
      ))}
      {account.kind === BANK && <li><button className="flex items-center gap-2 py-1.5 px-3 font-semibold text-[13px] text-accent-deep" onClick={() => onEdit({accountId: account.id})}><Plus/>Añadir tarjeta</button></li>}
    </ul>
  )
}
