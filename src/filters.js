import {Layers, User, Users} from 'lucide-react'
import {categoryGroups} from './categories.js'
import {total} from './finance.js'
import {METHOD_PREFIX, methodGroups, methodId} from './payments/methods.js'

export const ALL = 'todos'
export const OWN = 'mios'
export const SHARED = 'compartidos'
const BREAKDOWNS = 'desgloses'

const special = {
  [OWN]: e => !e.shared,
  [SHARED]: e => e.shared,
  [BREAKDOWNS]: e => e.included,
}

/** Un filtro es una categoría, una tarjeta o cuenta, o uno de los especiales. Vacío no filtra. */
export function matchesFilter(expense, filter) {
  if (!filter) return true
  if (special[filter]) return special[filter](expense)
  if (filter.startsWith(METHOD_PREFIX)) return (expense.paymentMethodId ?? null) === methodId(filter)
  return expense.category === filter
}

export const filterGroups = methods => [
  {options: [{value: ALL, label: 'Todos'}]},
  {label: 'Reparto', options: [
    {value: OWN, label: 'Míos', Icon: User, color: '#6454df'},
    {value: SHARED, label: 'Compartidos', Icon: Users, color: '#0f9f8f'},
  ]},
  ...categoryGroups,
  ...methodGroups(methods).map(g => ({...g, label: g.label ?? 'Tarjeta o cuenta'})),
  {options: [{value: BREAKDOWNS, label: 'Desgloses', Icon: Layers, color: '#6a718b'}]},
]

/** Total de cada opción de una lista. */
export const totalsBy = (options, rows, view) =>
  options.map(option => ({...option, n: total(rows.filter(e => matchesFilter(e, option.value)), view)}))
