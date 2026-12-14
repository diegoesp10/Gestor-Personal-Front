import {Car, CreditCard, Droplet, Fuel, HeartPulse, House, Plus, Shirt, ShoppingBag, Ticket, Utensils, Wifi, Zap} from 'lucide-react'
import {cleanName, CUSTOM_NAME_LENGTH, customValue, sameName} from './custom.js'
import {CARD, cats, group, groups} from './finance.js'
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
export const NEW_CATEGORY = 'nueva-categoria'
const expenseMenus = menus => menusOf(menus, EXPENSE_AREA)
export const categoryOf = (expense, menus = []) => categoryOptions.find(o => o.value === expense.category)
  ?? customOption(expense.category, expenseMenus(menus), styles.Otros)
/** Series de una gráfica: las categorías que hay, con las propias reunidas en Otros. */
export const categorySeries = (rows, menus = []) =>
  typeSeries(rows, {types: spendingOptions, other: 'Otros', typeOf: e => e.category, labelOf: category => categoryOf({category}, menus).label})
/** Categorías propias: las de los menús creados y las que ya tienen gastos. */
export const customOptions = (data, menus = []) => customOptionsOf(data.map(e => e.category), expenseMenus(menus), styles.Otros)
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

export const groupsWithCustom = (custom, edit = false) => [
  ...categoryGroups,
  ...(custom.length || edit ? [{label: 'Mis categorías', options: [
    ...custom,
    ...(edit ? [{value: NEW_CATEGORY, label: 'Nueva categoría', Icon: Plus, color: VIOLET}] : []),
  ]}] : []),
]
