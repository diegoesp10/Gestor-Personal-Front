import {ArrowLeftRight, BriefcaseBusiness, Coins, HandCoins, LifeBuoy, Volleyball} from 'lucide-react'
import {customOption, customOptionsOf, INCOME_AREA, menusOf} from '../menus/menus.js'
import {typeSeries} from '../series.js'
import {GOLD, ORANGE, PINK, SKY, TEAL, VIOLET} from '../theme.js'

export const PAYROLL = 'Payroll'
export const SEVERANCE = 'Severance'
export const UNEMPLOYMENT = 'Unemployment'
export const FOOTBALL = 'Football'
export const TRANSFER = 'Transfer'
export const OTHER = 'Other'

/** Tipos de ingreso de serie, siempre en este orden: los colores están elegidos para distinguirse entre vecinos. */
export const kinds = [
  {value: PAYROLL, label: 'Nómina', Icon: BriefcaseBusiness, color: VIOLET},
  {value: SEVERANCE, label: 'Finiquito', Icon: HandCoins, color: SKY},
  {value: UNEMPLOYMENT, label: 'Desempleo', Icon: LifeBuoy, color: ORANGE},
  {value: FOOTBALL, label: 'Fútbol', Icon: Volleyball, color: TEAL},
  {value: TRANSFER, label: 'Transferencia', Icon: ArrowLeftRight, color: PINK},
  {value: OTHER, label: 'Otros', Icon: Coins, color: GOLD},
]
const other = kinds.at(-1)
const customStyle = {Icon: other.Icon, color: other.color}
const incomeMenus = menus => menusOf(menus, INCOME_AREA)

export const kindOf = (income, menus = []) => kinds.find(k => k.value === income.kind) ?? customOption(income.kind, incomeMenus(menus), customStyle)
/** Tipos propios: los de los menús creados y los que ya tienen ingresos. */
export const customKinds = (data, menus = []) => customOptionsOf(data.map(i => i.kind), incomeMenus(menus), customStyle)
export const kindGroups = custom => [{options: kinds}, ...(custom.length ? [{label: 'Mis tipos', options: custom}] : [])]

/** Series de una gráfica: los tipos que hay, con los propios reunidos en Otros. */
export const kindSeries = (rows, menus = []) =>
  typeSeries(rows, {types: kinds, other: OTHER, typeOf: i => i.kind, labelOf: kind => kindOf({kind}, menus).label})
