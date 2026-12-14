import {Banknote, Landmark, WalletCards} from 'lucide-react'
import {entityLabel} from '../finance.js'
import {ORANGE, SKY, TEAL} from '../theme.js'

export const BANK = 'Bank'
export const CASH = 'Cash'
export const WALLET = 'Wallet'
/** Sin filtrar por cuenta. */
export const ALL_ACCOUNTS = 0

/** Tipos de cuenta. Los monederos solo dicen con qué se pagó: no llevan saldo. */
export const accountKinds = {
  [BANK]: {label: 'Banco', plural: 'Cuentas', Icon: Landmark, color: SKY, note: 'Dinero digital: cuenta corriente o de ahorro.'},
  [CASH]: {label: 'Efectivo', plural: 'Efectivo', Icon: Banknote, color: TEAL, note: 'Dinero en mano, fuera del banco.'},
  [WALLET]: {label: 'Monedero', plural: 'Monederos', Icon: WalletCards, color: ORANGE, note: 'Solo dice con qué pagas (Waylet, PayPal…). No lleva saldo.'},
}
export const hasBalance = account => account.kind !== WALLET

/** Opciones para los desplegables, por tipo de cuenta. */
export const accountGroups = accounts => Object.entries(accountKinds)
  .map(([kind, {plural, Icon, color}]) => ({
    label: plural,
    options: accounts.filter(a => a.kind === kind).map(a => ({value: String(a.id), label: entityLabel(a), Icon, color})),
  }))
  .filter(g => g.options.length)

/** Cuentas en las que puede entrar dinero. */
export const incomeAccounts = accounts => accounts.filter(hasBalance)

/** Cuenta en la que suele entrar un tipo de ingreso: la del último de ese tipo o, si no hay, el primer banco. Los ingresos llegan del más reciente al más antiguo. */
export function usualAccount(accounts, incomes, kind) {
  const open = incomeAccounts(accounts)
  const last = incomes.find(i => i.kind === kind && open.some(a => a.id === i.accountId))
  return last?.accountId ?? (open.find(a => a.kind === BANK) ?? open[0])?.id
}

/** Movimientos de una cuenta, o todos si no se elige ninguna. */
export const inAccount = (rows, accountId) => accountId ? rows.filter(r => r.accountId === accountId) : rows

/** Dinero en bancos y en efectivo. `pending` son las cuentas cuyo saldo aún no se sabe; sin ninguno conocido, la suma es null. */
export function moneyByKind(accounts) {
  const sum = rows => {
    const known = rows.filter(a => a.balanceCents !== null)
    return {cents: known.length ? known.reduce((n, a) => n + a.balanceCents, 0) : null, pending: rows.length - known.length, count: rows.length}
  }
  const open = accounts.filter(hasBalance)
  return {total: sum(open), digital: sum(open.filter(a => a.kind === BANK)), cash: sum(open.filter(a => a.kind === CASH))}
}
