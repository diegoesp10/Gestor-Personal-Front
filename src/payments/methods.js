import {CreditCard, Landmark} from 'lucide-react'
import {methodLabel} from '../finance.js'

export const CARD_KIND = 'Card'
export const ACCOUNT_KIND = 'Account'

const kinds = {[CARD_KIND]: {label: 'Tarjeta', Icon: CreditCard}, [ACCOUNT_KIND]: {label: 'Cuenta', Icon: Landmark}}
const colors = ['#6859e9', '#3b82f6', '#d65db1', '#0f9f8f', '#e0763a', '#8b5cf6']

export const kindGroups = [{options: Object.entries(kinds).map(([value, {label, Icon}]) => ({value, label, Icon, color: colors[0]}))}]

// Valor de cada tarjeta o cuenta en desplegables y filtros.
export const METHOD_PREFIX = 'pago:'
export const UNASSIGNED = METHOD_PREFIX + '0'
export const methodValue = id => METHOD_PREFIX + (id ?? 0)
export const methodId = value => Number(value.slice(METHOD_PREFIX.length)) || null

export const unassignedOption = {value: UNASSIGNED, label: 'Sin asignar', Icon: CreditCard, color: '#8f8bb3'}

export const methodOptions = methods => methods.map((method, i) => ({
  value: methodValue(method.id), label: methodLabel(method), kind: method.kind, Icon: kinds[method.kind].Icon, color: colors[i % colors.length],
}))

/** Opciones para los desplegables: sin asignar, tarjetas y cuentas. */
export function methodGroups(methods) {
  const options = methodOptions(methods)
  return [
    {options: [unassignedOption]},
    {label: 'Tarjetas', options: options.filter(o => o.kind === CARD_KIND)},
    {label: 'Cuentas', options: options.filter(o => o.kind === ACCOUNT_KIND)},
  ].filter(g => g.options.length)
}
