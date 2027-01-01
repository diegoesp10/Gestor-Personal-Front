import {CalendarClock, CreditCard, Zap} from 'lucide-react'
import {formatDate, months} from '../finance.js'
import {today} from '../latest/latest.js'
import {VIOLET} from '../theme.js'

export const DEBIT = 'Debit'
export const CREDIT = 'Credit'

/** Cuándo sale de la cuenta lo que se paga con cada tipo de tarjeta. */
export const cardKinds = {
  [DEBIT]: {label: 'Débito', Icon: Zap, short: 'Débito · se cobra al momento', note: 'Cada gasto se descuenta de la cuenta al momento.'},
  [CREDIT]: {label: 'Crédito', Icon: CalendarClock, note: 'Lo que gastas durante el mes se acumula y se descuenta de la cuenta de una vez, el día 1 del mes siguiente.'},
}
export const isCredit = card => card.kind === CREDIT

/** Aspecto del cobro mensual de una tarjeta de crédito entre los movimientos de su cuenta. */
export const chargeStyle = {label: 'Cobro de tarjeta', Icon: CreditCard, color: VIOLET}

/** Año y mes, del 1 al 12, de los gastos que incluye un cobro: los del mes anterior. */
export function chargedPeriod({date}) {
  const [year, month] = date.split('-').map(Number)
  return month === 1 ? [year - 1, 12] : [year, month - 1]
}
/** «diciembre de 2026» */
export function chargedMonth(charge) {
  const [year, month] = chargedPeriod(charge)
  return `${months[month - 1].toLowerCase()} de ${year}`
}
/** Cuándo se descuenta de la cuenta un gasto pagado con crédito. */
export const chargeNote = (date, now = today()) => (date <= now ? 'En el cobro del ' : 'Se cobra el ') + formatDate(date)

/** Lo gastado con las tarjetas de crédito de una cuenta que se cobrará la próxima vez. */
export const unpaidCents = account => account.cards.reduce((sum, card) => sum + (card.nextCharge?.cents ?? 0), 0)
