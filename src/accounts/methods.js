import {CreditCard} from 'lucide-react'
import {isCredit} from './cards.js'
import {apart, entityLabel, home, paidWith} from '../finance.js'
import {accountKinds, BANK} from './accounts.js'
import {GOLD, ORANGE, PINK, SKY, TEAL, VIOLET} from '../theme.js'

const CARDS = 'Card'
const colors = [VIOLET, SKY, PINK, TEAL, ORANGE, GOLD]

// Valor de cada tarjeta o cuenta en desplegables y filtros: `pago:c2` es una tarjeta y `pago:a1` una cuenta sin tarjeta.
export const METHOD_PREFIX = 'pago:'
export const methodValue = payment => METHOD_PREFIX + paidWith(payment)

/** El valor como parámetros de la búsqueda del servidor. */
export function methodCriteria(value) {
  const id = Number(value.slice(METHOD_PREFIX.length + 1))
  return value[METHOD_PREFIX.length] === 'c' ? {cardId: id} : {accountId: id, withCard: false}
}

/** Todo con lo que se puede pagar: las tarjetas, cada una con su cuenta, y las cuentas. */
export const methodsOf = accounts => [
  ...accounts.flatMap(a => a.cards).map(c => ({accountId: c.accountId, cardId: c.id, kind: CARDS, isCredit: isCredit(c), Icon: CreditCard, label: entityLabel(c)})),
  ...accounts.map(a => ({accountId: a.id, cardId: null, kind: a.kind, Icon: accountKinds[a.kind].Icon, label: entityLabel(a)})),
].map((method, i) => ({...method, value: methodValue(method), color: colors[i % colors.length]}))

/** Con qué se suele pagar una categoría: el hogar con un banco y lo demás con una tarjeta. */
export function defaultMethod(methods, category) {
  const kind = home.includes(category) ? BANK : CARDS
  return methods.find(m => m.kind === kind) ?? methods[0]
}

/** Si solo paga gastos que se llevan aparte. Sin ningún gasto, no. */
export function paysOnlyApart(method, expenses) {
  const paid = expenses.filter(e => methodValue(e) === method.value)
  return paid.length > 0 && paid.every(apart)
}

/** Opciones para los desplegables: las tarjetas primero y después cada tipo de cuenta. */
export const methodGroups = methods => [[CARDS, 'Tarjetas'], ...Object.entries(accountKinds).map(([kind, {plural}]) => [kind, plural])]
  .map(([kind, label]) => ({label, options: methods.filter(m => m.kind === kind)}))
  .filter(g => g.options.length)
