import {Car, CreditCard, Droplet, Fuel, HeartPulse, House, LayoutGrid, Plus, Shirt, ShoppingBag, Ticket, Utensils, Wifi, Zap} from 'lucide-react'
import {cleanName, CUSTOM_NAME_LENGTH, customValue, sameName} from './custom.js'
import {apart, CARD, cats, FUEL_PAGE, group, groups} from './finance.js'
import {customOption, customOptionsOf, EXPENSE_AREA, menusOf} from './menus/menus.js'
import {typeSeries} from './series.js'
import {VIOLET, BROWN, CYAN, GRAY, TEAL, LIME, PINK, ORANGE, LILAC, SKY, GOLD} from './theme.js'

// Los seis primeros están elegidos para distinguirse entre vecinos en las gráficas apiladas.
const styles = {
  [CARD]: {Icon: CreditCard, color: VIOLET},
  Alquiler: {Icon: House, color: TEAL},
  Energía: {Icon: Zap, color: GOLD},
  Agua: {Icon: Droplet, color: SKY},
  Internet: {Icon: Wifi, color: PINK},
  Comida: {Icon: Utensils, color: ORANGE},
  Ropa: {Icon: Shirt, color: LILAC},
  Ocio: {Icon: Ticket, color: BROWN},
  Transporte: {Icon: Car, color: LIME},
  Gasolina: {Icon: Fuel, color: TEAL},
  Salud: {Icon: HeartPulse, color: CYAN},
  Otros: {Icon: ShoppingBag, color: GRAY},
}

const labels = {[CARD]: 'Total de tarjeta'}

/** Estilo de cada grupo de categorías, en el mismo orden que `groups`. */
export const groupStyles = [styles[CARD], styles.Alquiler, styles.Comida, {Icon: ShoppingBag, color: styles.Ropa.color}]
  .map((style, i) => ({...style, label: groups[i]}))

export const categoryOptions = cats.map(value => ({value, label: labels[value] ?? value, tag: value, ...styles[value]}))
/** Para repartir totales: de los de tarjeta solo queda lo que no se ha detallado. */
export const spendingOptions = categoryOptions.map(o => o.value === CARD ? {...o, label: groups[0]} : o)
/** Icono del menú de cada categoría de serie que puede tenerlo: las demás ya tienen su sección. */
const menuIcons = {
  Alquiler: 'building', Energía: 'bolt', Agua: 'drop', Internet: 'wifi',
  Ropa: 'shirt', Ocio: 'ticket', Transporte: 'bus', Salud: 'health', Otros: 'folder',
}
export const menuTypes = categoryOptions.filter(o => menuIcons[o.value]).map(o => ({...o, icon: menuIcons[o.value]}))
export const NEW_CATEGORY = 'nueva-categoria'
const expenseMenus = menus => menusOf(menus, EXPENSE_AREA)
export const categoryOf = (expense, menus = []) => categoryOptions.find(o => o.value === expense.category)
  ?? customOption(expense.category, expenseMenus(menus), styles.Otros)
/** Series de una gráfica: las categorías que hay, con las propias reunidas en Otros. */
export const categorySeries = (rows, menus = []) =>
  typeSeries(rows, {types: spendingOptions, other: 'Otros', typeOf: e => e.category, labelOf: category => categoryOf({category}, menus).label})
/** Categorías propias: las de los menús creados y las que ya tienen gastos. */
export const customOptions = (data, menus = []) => customOptionsOf(data.map(e => e.category), expenseMenus(menus), styles.Otros)
/** Sección del menú en la que está un gasto: el menú propio de su categoría, si lo tiene, o la página de su grupo. */
export function sectionOf(expense, menus = []) {
  if (expenseMenus(menus).some(m => m.category === expense.category)) return expense.category
  return apart(expense) ? FUEL_PAGE : group(expense) + 2
}
/** Pestañas de Resto de gastos: todos juntos o una de sus categorías. */
export const ALL_REST = ''
export const restTabs = custom => [
  {value: ALL_REST, label: 'Todos', Icon: LayoutGrid, color: VIOLET},
  ...categoryOptions.filter(({value}) => group({category: value}) === 3 && !apart({category: value})),
  ...custom,
]
export function newCategory(text, custom) {
  const label = cleanName(text)
  if (!label || label.length > CUSTOM_NAME_LENGTH) return null
  const same = name => sameName(name, label)
  if (categoryOptions.some(o => same(o.value) || same(o.label))) return null
  return custom.find(o => same(o.label))?.value ?? customValue(label)
}

/** Opciones para los desplegables. El total de tarjeta, que es un caso especial, va al final. */
export const categoryGroups = [1, 2, 3, 0].map(i => ({
  label: i ? groups[i] : 'Tarjeta',
  options: categoryOptions.filter(({value}) => group({category: value}) === i),
}))

/** Opciones para elegir la categoría de un gasto, con las propias y la de crear otra. */
export const groupsWithCustom = custom => [
  ...categoryGroups,
  {label: 'Mis categorías', options: [...custom, {value: NEW_CATEGORY, label: 'Nueva categoría', Icon: Plus, color: VIOLET}]},
]
