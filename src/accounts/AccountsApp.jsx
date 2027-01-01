import React, {useEffect, useState} from 'react'
import {ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Banknote, Landmark, LayoutDashboard, Plus, ReceiptText, TrendingUp, Wallet} from 'lucide-react'
import {ACCOUNTS, EXPENSES, INCOMES} from '../components/AreaSwitch.jsx'
import {HeroCard} from '../components/HeroCard.jsx'
import {Layout} from '../components/Layout.jsx'
import {PageTitle} from '../components/PageTitle.jsx'
import {StatCard} from '../components/StatCard.jsx'
import {EXPENSE_COLOR, INCOME_COLOR} from '../compare/format.js'
import {entityLabel, money, signed, spent} from '../finance.js'
import {LatestMovements} from '../latest/LatestMovements.jsx'
import {AccountCard} from './AccountCard.jsx'
import {AccountDialog} from './AccountDialog.jsx'
import {accountKinds, BANK, CASH, hasBalance, moneyByKind} from './accounts.js'
import {BalanceDialog} from './BalanceDialog.jsx'
import {unpaidCents} from './cards.js'
import {CardDialog} from './CardDialog.jsx'
import {CardList} from './CardList.jsx'
import {MovementTable} from './MovementTable.jsx'
import {TransferDialog} from './TransferDialog.jsx'
import {newTransfer} from './transfers.js'

const SUMMARY = 0
const UNKNOWN = 'Sin saldo'
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
const flowNote = (n, one, many, transfers) => [(n || !transfers) && plural(n, one, many), transfers && plural(transfers, 'transferencia', 'transferencias')].filter(Boolean).join(' · ')
const amount = cents => cents === null ? UNKNOWN : money(cents)
const countNote = ({pending, count}) => pending ? `Falta el saldo de ${pending} de ${count}` : plural(count, 'cuenta', 'cuentas')

/**
 * Área de cuentas: el dinero en bancos y en efectivo, las tarjetas de cada cuenta y sus movimientos.
 * `custom` son las categorías de gasto propias. `onChange(ruta, método, datos)` guarda en la API y recarga; `onOpen(área, cuenta)` abre los gastos o ingresos de una cuenta,
 * `onMovement(movimiento)`, uno de ellos en su sección, y `onCharge(cobro)`, lo que incluye el cobro de una tarjeta.
 */
export function AccountsApp({user, accounts, custom, onArea, onOpen, onMovement, onCharge, onChange, onReload, onLogout, onSignedOut}) {
  const [page, setPage] = useState(SUMMARY)
  // Ventana abierta: {account}, {card}, {balance} o {transfer}, con lo que se edita.
  const [dialog, setDialog] = useState(null)
  // Los ingresos se guardan en su área: al entrar aquí, los saldos pueden haber cambiado.
  useEffect(() => { onReload() }, [])

  const current = accounts.find(a => a.id === page)
  const close = () => setDialog(null)
  const pages = [
    {id: SUMMARY, label: 'Resumen', Icon: LayoutDashboard},
    ...accounts.map((a, i) => ({id: a.id, label: a.name, Icon: accountKinds[a.kind].Icon, heading: i ? undefined : 'Mis cuentas'})),
  ]
  function changePage(next) {
    setPage(next)
    window.scrollTo(0, 0)
  }

  return (
    <Layout area={ACCOUNTS} page={current?.id ?? SUMMARY} onPage={changePage} onAdd={() => setDialog({account: {}})} addLabel="cuenta" {...{pages, onArea, user, onLogout}}>
      {current
        ? <AccountPage account={current} version={accounts} onMovement={onMovement} onCharge={onCharge} onSignedOut={onSignedOut} onOpen={area => onOpen(area, current.id)}
          onEdit={() => setDialog({account: current})} onBalance={() => setDialog({balance: current})} onCard={card => setDialog({card})}
          {...{accounts, custom}} onTransfer={transfer => setDialog({transfer})}/>
        : <Summary accounts={accounts} onMovement={onMovement} onSignedOut={onSignedOut} onAdd={() => setDialog({account: {}})} onTransfer={() => setDialog({transfer: newTransfer(accounts)})} onPage={changePage}
          onEdit={account => setDialog({account})} onBalance={balance => setDialog({balance})} onCard={card => setDialog({card})}/>}
      {dialog?.account && <AccountDialog account={dialog.account} accounts={accounts} onChange={onChange} onClose={close}/>}
      {dialog?.balance && <BalanceDialog account={dialog.balance} onChange={onChange} onClose={close}/>}
      {dialog?.transfer && <TransferDialog transfer={dialog.transfer} accounts={accounts} onChange={onChange} onClose={close}/>}
      {dialog?.card && <CardDialog card={dialog.card} accounts={accounts} onChange={onChange} onClose={close}/>}
    </Layout>
  )
}

function Summary({accounts, onMovement, onSignedOut, onAdd, onTransfer, onPage, onEdit, onBalance, onCard}) {
  const {total, digital, cash} = moneyByKind(accounts)
  return <>
    <header className="flex justify-between items-center gap-3">
      <PageTitle note="Mis cuentas" title="Mi dinero"/>
      <button className="primary" onClick={onAdd}><Plus/>Añadir<span className="hidden sm:inline">cuenta</span></button>
    </header>
    <div className="summary xl:grid-cols-3!">
      <HeroCard label="Dinero total" value={amount(total.cents)} note={countNote(total)} className="max-xl:col-span-2"/>
      <StatCard label="En cuentas" Icon={Landmark} color={accountKinds[BANK].color} value={amount(digital.cents)} note={countNote(digital)}/>
      <StatCard label="En efectivo" Icon={Banknote} color={accountKinds[CASH].color} value={amount(cash.cents)} note={countNote(cash)}/>
    </div>
    {accounts.length > 0 && <LatestMovements accounts={accounts} version={accounts} onMovement={onMovement} onSignedOut={onSignedOut}/>}
    {total.count > 0 && <button className="btn self-start" onClick={onTransfer}><ArrowLeftRight/>Pasar dinero entre cuentas</button>}
    {total.pending > 0 && <p className="muted">La app no puede saber cuánto tienes: no están todos tus movimientos desde el principio. Pulsa «Poner saldo» en cada cuenta y desde ahí se actualizará solo.</p>}
    <div className="grid md:grid-cols-2 2xl:grid-cols-3 gap-5">
      {accounts.map(a => <AccountCard key={a.id} account={a} onOpen={() => onPage(a.id)} onEdit={() => onEdit(a)} onBalance={() => onBalance(a)} onCard={onCard}/>)}
    </div>
    {!accounts.length && <p className="panel p-8 text-center muted">Crea tu primera cuenta: un banco o el dinero que tienes en efectivo.</p>}
  </>
}

function AccountPage({account, accounts, custom, version, onEdit, onBalance, onTransfer, onCard, onOpen, onMovement, onCharge, onSignedOut}) {
  const withBalance = hasBalance(account)
  const unpaid = unpaidCents(account)
  return <>
    <header><PageTitle note={accountKinds[account.kind].label} title={entityLabel(account)} editLabel="Editar cuenta" onEdit={onEdit}/></header>
    <div className="flex flex-wrap gap-2">
      {withBalance && <button className="btn" onClick={onBalance}><Wallet/>{account.balanceCents === null ? 'Poner saldo' : 'Ajustar saldo'}</button>}
      {withBalance && <button className="btn" onClick={() => onTransfer(newTransfer(accounts, account.id))}><ArrowLeftRight/>Pasar dinero</button>}
      <button className="btn" onClick={() => onOpen(EXPENSES)}><ReceiptText/>Sus gastos</button>
      {withBalance && <button className="btn" onClick={() => onOpen(INCOMES)}><TrendingUp/>Sus ingresos</button>}
    </div>
    <div className="summary xl:grid-cols-3!">
      {withBalance && <>
        <HeroCard label="Saldo" value={amount(account.balanceCents)} note={account.balanceCents === null ? 'Di cuánto hay y se actualizará solo' : unpaid ? `Faltan por cobrar ${spent(unpaid)} de tarjeta` : 'Se actualiza con cada movimiento'} className="max-xl:col-span-2"/>
        <StatCard label="Ha entrado" Icon={ArrowDownLeft} color={INCOME_COLOR} value={signed(account.inCents)} note={flowNote(account.incomes, 'ingreso', 'ingresos', account.transfersIn)}/>
      </>}
      <StatCard label="Ha salido" Icon={ArrowUpRight} color={EXPENSE_COLOR} value={spent(account.outCents)} note={flowNote(account.expenses, 'gasto', 'gastos', account.transfersOut)}/>
    </div>
    <LatestMovements accounts={accounts} account={account.id} version={version} onMovement={onMovement} onSignedOut={onSignedOut}/>
    {(account.kind === BANK || account.cards.length > 0) && <section className="panel p-5 sm:p-6"><h2 className="mb-3">Tarjetas asociadas</h2><CardList account={account} onEdit={onCard}/></section>}
    <MovementTable key={account.id} {...{account, accounts, custom, version, onMovement, onCharge, onTransfer, onSignedOut}}/>
  </>
}
