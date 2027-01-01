import {CalendarClock, CreditCard, Zap} from 'lucide-react'
import {addDays, formatDate, months} from '../finance.js'
import {today} from '../latest/latest.js'
import {VIOLET} from '../theme.js'

export const DEBIT = 'Debit'
export const CREDIT = 'Credit'

/** Cuándo sale de la cuenta lo que se paga con cada tipo de tarjeta. */
export const cardKinds = {
  [DEBIT]: {label: 'Débito', Icon: Zap, short: 'Débito · se cobra al momento', note: 'Cada gasto se descuenta de la cuenta al momento.'},
  [CREDIT]: {label: 'Crédito', Icon: CalendarClock, note: 'Lo que gastas se acumula y se descuenta de la cuenta de una vez, el día de cobro.'},
}
export const isCredit = card => card.kind === CREDIT

/**
 * Días de cierre y de cobro de una tarjeta de crédito: del 1 al 28, que están en todos los meses, o el último.
 * La API es la que calcula los cobros; aquí solo se anuncia cómo quedarían al cambiar los días.
 */
export const LAST_DAY = 31
export const cycleDays = [...Array.from({length: 28}, (_, i) => ({value: i + 1, label: `Día ${i + 1}`})), {value: LAST_DAY, label: 'Fin de mes'}]
export const CALENDAR_MONTH = {closingDay: LAST_DAY, chargeDay: 1}

/** La fecha AAAA-MM-DD de un día en un mes que puede salirse del año: el 13 es enero del siguiente. */
function dayOf(year, month, day) {
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return new Date(Date.UTC(year, month - 1, Math.min(day, last))).toISOString().slice(0, 10)
}

/** Periodo en el que cae una fecha y el día en que se cobra: {from, to, date}. */
export function periodOf(date, {closingDay, chargeDay}) {
  const [year, month, day] = date.split('-').map(Number)
  const closing = month + (day > closingDay ? 1 : 0)
  return {from: addDays(dayOf(year, closing - 1, closingDay), 1), to: dayOf(year, closing, closingDay), date: dayOf(year, closing + (chargeDay > closingDay ? 0 : 1), chargeDay)}
}

/** Los periodos desde una fecha hasta el de hoy. El primero empieza en ella. */
export function periodsSince(from, cycle, now = today()) {
  const periods = []
  for (let start = from; !periods.length || start <= now; start = addDays(periods.at(-1).to, 1)) periods.push({...periodOf(start, cycle), from: start})
  return periods
}

/** Aspecto del cobro mensual de una tarjeta de crédito entre los movimientos de su cuenta. */
export const chargeStyle = {label: 'Cobro de tarjeta', Icon: CreditCard, color: VIOLET}

/** Año y mes, del 1 al 12, de los gastos que incluye un cobro, si son los de un mes natural. */
export function chargedMonth({chargedFrom, chargedTo}) {
  const [year, month] = chargedFrom.split('-').map(Number)
  return chargedFrom === dayOf(year, month, 1) && chargedTo === dayOf(year, month, LAST_DAY) ? {year, month} : null
}
/** «Lo gastado en diciembre de 2026» o «Lo gastado del 21/12/2026 al 20/01/2027» */
export function chargedNote(charge) {
  const month = chargedMonth(charge)
  return 'Lo gastado ' + (month ? `en ${months[month.month - 1].toLowerCase()} de ${month.year}` : `del ${formatDate(charge.chargedFrom)} al ${formatDate(charge.chargedTo)}`)
}
/** Cuándo se descuenta de la cuenta un gasto pagado con crédito. */
export const chargeNote = (date, now = today()) => (date <= now ? 'En el cobro del ' : 'Se cobra el ') + formatDate(date)

/** Lo gastado con una tarjeta de crédito, y con las de una cuenta, que aún no se ha cobrado. */
export const unpaidOf = card => (card.unpaid ?? []).reduce((sum, charge) => sum + charge.cents, 0)
export const unpaidCents = account => account.cards.reduce((sum, card) => sum + unpaidOf(card), 0)
