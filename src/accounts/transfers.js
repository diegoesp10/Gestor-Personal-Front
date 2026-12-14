import {ArrowLeftRight} from 'lucide-react'
import {entityLabel} from '../finance.js'
import {GRAY} from '../theme.js'
import {BANK, incomeAccounts} from './accounts.js'

/** Cuenta del usuario que no está en la aplicación. En la API es null. */
export const OUTSIDE = 0
const OUTSIDE_LABEL = 'Otra cuenta mía'

/** Aspecto de las transferencias entre cuentas propias: ni ingreso ni gasto. */
export const transferStyle = {label: 'Entre mis cuentas', Icon: ArrowLeftRight, color: GRAY}

/** Nombre de una transferencia vista desde una de sus cuentas: de dónde viene o a dónde va. */
export function transferTitle({isIncome, otherAccountId}, accounts) {
  const other = accounts.find(a => a.id === otherAccountId)
  return (isIncome ? 'Desde ' : 'A ') + (other ? entityLabel(other) : OUTSIDE_LABEL.toLowerCase())
}

/** Transferencia que se edita a partir de su movimiento en una cuenta. */
export const transferOf = ({id, date, cents, description, isIncome, otherAccountId}, accountId) => {
  const other = otherAccountId ?? OUTSIDE
  return {id, date, cents, description, from: isIncome ? other : accountId, to: isIncome ? accountId : other}
}

/** Transferencia nueva: sale de la cuenta abierta o del primer banco, y va a otra de las cuentas. */
export function newTransfer(accounts, accountId) {
  const open = incomeAccounts(accounts)
  const from = open.find(a => a.id === accountId) ?? open.find(a => a.kind === BANK) ?? open[0]
  return {from: from?.id ?? OUTSIDE, to: open.find(a => a.id !== from?.id)?.id ?? OUTSIDE}
}

/** Cuentas entre las que se puede pasar dinero. */
export const transferAccounts = accounts => [...incomeAccounts(accounts), {id: OUTSIDE, name: OUTSIDE_LABEL + ' que no está aquí'}]

export const transferPayload = ({date, cents, description, from, to}) => ({
  date, cents, description: description.trim() || null, fromAccountId: from || null, toAccountId: to || null,
})
