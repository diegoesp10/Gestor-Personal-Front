import {categoryOf} from '../categories.js'
import {kindOf} from '../income/kinds.js'
import {chargeStyle} from './cards.js'
import {transferStyle} from './transfers.js'

/** Un gasto y un ingreso como movimientos: lo necesario para abrirlos en su sección. */
export const expenseMovement = ({id, date, category, accountId}) => ({isIncome: false, id, date, type: category, accountId})
export const incomeMovement = ({id, date, kind, accountId}) => ({isIncome: true, id, date, type: kind, accountId})

/** Icono, color y nombre del tipo de un movimiento de una cuenta: gasto, ingreso, transferencia o cobro de una tarjeta de crédito. Recibe los menús y los tipos de ingreso del usuario. */
export function styleOf({isTransfer, isCharge, isIncome, type}, {menus, types} = {}) {
  if (isCharge) return chargeStyle
  if (isTransfer) return transferStyle
  return isIncome ? kindOf({kind: type}, types) : categoryOf({category: type}, menus)
}
