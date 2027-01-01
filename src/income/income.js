import {isCustom, isTypeSection} from '../custom.js'
import {total} from '../finance.js'
import {groupKey, groupLabel, groupRows, MONTH} from '../grouping.js'
import {INCOME_AREA, menusOf} from '../menus/menus.js'
import {kinds, FOOTBALL, OTHER, PAYROLL, SEVERANCE, TRANSFER, UNEMPLOYMENT} from './kinds.js'

/** Secciones del menú de ingresos y los tipos que muestra cada una. La primera los muestra todos y Otros, también los propios. */
export const sections = [
  {label: 'Resumen', kinds: null, initial: PAYROLL},
  {label: 'Trabajo', kinds: [PAYROLL, SEVERANCE], initial: PAYROLL},
  {label: 'Desempleo', kinds: [UNEMPLOYMENT], initial: UNEMPLOYMENT},
  {label: 'Fútbol', kinds: [FOOTBALL], initial: FOOTBALL},
  {label: 'Transferencias', kinds: [TRANSFER], initial: TRANSFER},
  {label: 'Otros', kinds: [OTHER], initial: OTHER, custom: true},
]
const otherSections = sections.flatMap(s => s.custom ? [] : s.kinds ?? [])

/** `section` es el índice de una sección o, en un menú propio, el tipo que muestra. */
export function inSection(income, section) {
  if (isTypeSection(section)) return income.kind === section
  const {kinds, custom} = sections[section]
  return !kinds || kinds.includes(income.kind) || (!!custom && isCustom(income.kind))
}

/** Sección en la que está un ingreso: el menú propio de su tipo, si lo tiene, o la primera que lo muestra después del resumen. */
export const sectionOf = (income, menus = []) => menusOf(menus, INCOME_AREA).some(m => m.category === income.kind)
  ? income.kind
  : sections.findIndex((_, i) => i > 0 && inSection(income, i))

/** `inSection` como parámetros de la búsqueda del servidor. */
export function sectionCriteria(section) {
  if (isTypeSection(section)) return {kinds: [section]}
  const {kinds, custom} = sections[section]
  return custom ? {exclude: otherSections} : {kinds: kinds ?? []}
}

/** Campos de los filtros de la tabla en una sección. Con un solo tipo no hay nada que elegir. */
export const filterFields = (section, custom) => [
  {key: 'kind', label: 'Tipo de ingreso', options: [...kinds, ...custom].filter(k => inSection({kind: k.value}, section))},
].filter(field => field.options.length > 1)

/** Total, media por mes con ingresos, mejor mes y último ingreso. Los ingresos llegan del más reciente al más antiguo. */
export function incomeStats(rows) {
  const months = groupRows(rows, MONTH).map(g => ({label: g.label, cents: total(g.rows)}))
  const sum = total(rows)
  return {
    total: sum,
    months: months.length,
    average: months.length ? Math.round(sum / months.length) : 0,
    best: months.reduce((best, m) => m.cents > (best?.cents ?? 0) ? m : best, null),
    last: rows[0] ?? null,
  }
}

export const monthLabel = income => groupLabel(groupKey(income, MONTH), MONTH)
