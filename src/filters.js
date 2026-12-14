import {Layers, Paperclip, User, Users} from 'lucide-react'
import {groupsWithCustom} from './categories.js'
import {isCustom} from './custom.js'
import {apart, CARD, FOOD, FUEL, FUEL_PAGE, home, PAYMENTS_PAGE, total} from './finance.js'
import {METHOD_PREFIX, methodCriteria, methodGroups, methodValue} from './accounts/methods.js'
import {VIOLET, GRAY, TEAL} from './theme.js'

export const ALL = 'todos'
export const OWN = 'mios'
export const SHARED = 'compartidos'
const BREAKDOWNS = 'desgloses'

const special = {
  [OWN]: e => !e.shared,
  [SHARED]: e => e.shared,
  [BREAKDOWNS]: e => e.included,
  tickets: e => !!e.receipts?.length,
}

/** Los compartidos solo se marcan para encontrarlos: con este filtro o buscando #compartidos. */
export const sharedOption = {value: SHARED, label: 'Compartidos', Icon: Users, color: TEAL}

/** Un filtro es una categoría, una tarjeta o cuenta, o uno de los especiales. Vacío no filtra. */
export function matchesFilter(expense, filter) {
  if (!filter) return true
  if (special[filter]) return special[filter](expense)
  if (filter.startsWith(METHOD_PREFIX)) return methodValue(expense) === filter
  return expense.category === filter
}

const specialCriteria = {
  [OWN]: {shared: false},
  [SHARED]: {shared: true},
  [BREAKDOWNS]: {included: true},
  tickets: {receipts: true},
}
const groupSections = {
  3: {categories: home},
  4: {categories: [FOOD]},
  5: {exclude: [FUEL, CARD, ...home, FOOD]},
  [FUEL_PAGE]: {categories: [FUEL]},
}

/** `matchesFilter` como parámetros de la búsqueda del servidor. */
export function filterCriteria(filter) {
  if (!filter) return {}
  if (filter.startsWith(METHOD_PREFIX)) return methodCriteria(filter)
  return specialCriteria[filter] ?? {category: filter}
}

/** `inSection` como parámetros de la búsqueda del servidor. */
export function sectionCriteria(section) {
  if (isCustom(section)) return {categories: [section]}
  return section <= PAYMENTS_PAGE ? {exclude: [FUEL]} : groupSections[section]
}

export const filterGroups = (methods, custom = []) => [
  {options: [{value: ALL, label: 'Todos'}, {value: 'tickets', label: 'Con tickets', Icon: Paperclip, color: VIOLET}]},
  {label: 'Reparto', options: [
    {value: OWN, label: 'Míos', Icon: User, color: VIOLET},
    sharedOption,
  ]},
  // La gasolina tiene su propia sección: filtrar por ella no encontraría nada en las demás.
  ...groupsWithCustom(custom).map(g => ({...g, options: g.options.filter(o => !apart({category: o.value}))})),
  ...methodGroups(methods),
  {options: [{value: BREAKDOWNS, label: 'Detalle de tarjeta', Icon: Layers, color: GRAY}]},
]

/** Total de cada opción de una lista. */
export const totalsBy = (options, rows) =>
  options.map(option => ({...option, n: total(rows.filter(e => matchesFilter(e, option.value)))}))
