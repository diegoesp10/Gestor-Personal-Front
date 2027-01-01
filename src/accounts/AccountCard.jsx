import React from 'react'
import {ChevronRight, Pencil} from 'lucide-react'
import {entityLabel, money, signed, spent} from '../finance.js'
import {accountKinds, hasBalance} from './accounts.js'
import {CardList} from './CardList.jsx'

/** Una cuenta en el resumen: saldo, lo que ha entrado y salido, y sus tarjetas. */
export function AccountCard({account, onOpen, onEdit, onBalance, onCard}) {
  const {label, Icon, color} = accountKinds[account.kind]
  return (
    <section className="panel p-5 sm:p-6 flex flex-col gap-4" aria-label={account.name}>
      <div className="flex items-center gap-3">
        <span className="symbol" style={{'--tone': color}}><Icon/></span>
        <div className="min-w-0"><h2 className="break-words">{entityLabel(account)}</h2><p className="muted">{label}</p></div>
        <button className="icon-btn ml-auto text-faint" aria-label={'Editar ' + account.name} title="Editar cuenta" onClick={onEdit}><Pencil/></button>
      </div>
      {hasBalance(account) && (account.balanceCents === null
        ? <button className="btn self-start" onClick={onBalance}>Poner saldo</button>
        : <div className="flex items-center gap-2">
          <strong className={'text-2xl font-semibold tracking-tight tabular-nums ' + (account.balanceCents < 0 ? 'text-red-700' : '')}>{money(account.balanceCents)}</strong>
          <button className="text-[13px] font-semibold text-accent-deep px-2 py-1" onClick={onBalance}>Ajustar</button>
        </div>)}
      <dl className="grid gap-1.5 text-[13px]">
        {hasBalance(account) && <div className="flex justify-between gap-3"><dt className="muted">Ha entrado</dt><dd className="tabular-nums">{signed(account.inCents)}</dd></div>}
        <div className="flex justify-between gap-3"><dt className="muted">Ha salido</dt><dd className="tabular-nums">{spent(account.outCents)}</dd></div>
      </dl>
      <CardList account={account} onEdit={onCard}/>
      <button className="btn mt-auto" onClick={onOpen}>Ver movimientos<ChevronRight/></button>
    </section>
  )
}
