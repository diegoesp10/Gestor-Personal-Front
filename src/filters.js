import {Layers, Paperclip, User, Users} from 'lucide-react'
import {categoryGroups} from './categories.js'
import {isTypeSection} from './custom.js'
import {CARD, FOOD, FUEL, FUEL_PAGE, home, inSection, PAYMENTS_PAGE, REST_PAGE, total} from './finance.js'
import {METHOD_PREFIX, methodCriteria, methodValue} from './accounts/methods.js'
import {VIOLET, GRAY, TEAL} from './theme.js'

export const OWN = 'mios'
export const SHARED = 'compartidos'
const BREAKDOWNS = 'desgloses'
const TICKETS = 'tickets'

// Campos de los filtros de la tabla.
export const CATEGORY = 'category'
export const METHOD = 'method'
const SHARE = 'share'
const DETAIL = 'detail'

const special = {
  [OWN]: e => !e.shared,
  [SHARED]: e => e.shared,
  [BREAKDOWNS]: e => e.included,
  [TICKETS]: e => !!e.receipts?.length,
}

/** Los compartidos solo se marcan para encontrarlos: con este filtro o buscando #compartidos. */
export const sharedOption = {value: SHARED, label: 'Compartidos', Icon: Users, color: TEAL}

/** Si un gasto cumple un filtro: una categoría, una tarjeta o cuenta, o uno de los especiales. Vacío no filtra. */
export function matchesFilter(expense, filter) {
  if (!filter) return true
  if (special[filter]) return special[filter](expense)
  if (filter.startsWith(METHOD_PREFIX)) return methodValue(expense) === filter
  return expense.category === filter
}

/** Si cumple todo lo elegido en los filtros de la tabla: en cada campo, alguno de sus valores. */
export const matchesFilters = (expense, picked) =>
  Object.values(picked).every(values => !values.length || values.some(value => matchesFilter(expense, value)))

const specialCriteria = {
  [OWN]: {shared: false},
  [SHARED]: {shared: true},
  [BREAKDOWNS]: {included: true},
  [TICKETS]: {receipts: true},
}
const groupSections = {
  3: {categories: home},
  4: {categories: [FOOD]},
  [REST_PAGE]: {exclude: [FUEL, CARD, ...home, FOOD]},
  [FUEL_PAGE]: {categories: [FUEL]},
}

/** `matchesFilters` como parámetros de la búsqueda del servidor. */
export function filterCriteria(picked) {
  const only = key => picked[key]?.[0]
  return {
    category: picked[CATEGORY] ?? [],
    ...(only(METHOD) && methodCriteria(only(METHOD))),
    ...specialCriteria[only(SHARE)],
    ...specialCriteria[only(DETAIL)],
  }
}

/** `inSection` como parámetros de la búsqueda del servidor. */
export function sectionCriteria(section) {
  if (isTypeSection(section)) return {categories: [section]}
  return section <= PAYMENTS_PAGE ? {exclude: [FUEL]} : groupSections[section]
}

/** Campos de los filtros de la tabla en una sección. Los que solo tendrían una opción no salen: no quitarían nada. */
export const filterFields = ({section, methods, custom}) => [
  {key: CATEGORY, label: 'Categoría', options: [...categoryGroups.flatMap(g => g.options), ...custom].filter(o => inSection({category: o.value}, section))},
  {key: METHOD, label: 'Tarjeta o cuenta', single: true, options: methods},
  {key: SHARE, label: 'Reparto', single: true, options: [{value: OWN, label: 'Míos', Icon: User, color: VIOLET}, sharedOption]},
  {key: DETAIL, label: 'Detalle', single: true, options: [
    {value: TICKETS, label: 'Con tickets', Icon: Paperclip, color: VIOLET},
    {value: BREAKDOWNS, label: 'Detalle de tarjeta', Icon: Layers, color: GRAY},
  ]},
].filter(field => field.options.length > 1)

/** Total de cada opción de una lista. */
export const totalsBy = (options, rows) =>
  options.map(option => ({...option, n: total(rows.filter(e => matchesFilter(e, option.value)))}))
