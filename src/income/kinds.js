import {ArrowLeftRight, BriefcaseBusiness, Coins, HandCoins, LifeBuoy, Plus, Volleyball} from 'lucide-react'
import {cleanName, customName} from '../custom.js'
import {iconOf} from '../menus/menus.js'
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
/** Tipos de serie que pueden tener menú propio, con la clave de su icono: los demás ya tienen su sección. */
export const menuKinds = kinds.filter(k => [PAYROLL, SEVERANCE].includes(k.value)).map(k => ({...k, icon: 'briefcase'}))
const other = kinds.at(-1)
const customStyle = {Icon: other.Icon, color: other.color}
/** Valor de la opción que crea un tipo desde un desplegable. */
export const NEW_KIND = 'nuevo-tipo'

/** Los tipos creados por el usuario, como opciones. */
export const ownKinds = types => types.map(t => ({...customStyle, value: t.kind, label: t.name, Icon: iconOf(t), icon: t.icon}))
export const kindOf = ({kind}, types = []) => [...kinds, ...ownKinds(types)].find(k => k.value === kind) ?? {...customStyle, value: kind, label: customName(kind)}
/** Opciones para elegir el tipo de un ingreso, con la de crear otro. */
export const kindGroups = custom => [{options: kinds}, {label: 'Mis tipos', options: [...custom, {value: NEW_KIND, label: 'Nuevo tipo', Icon: Plus, color: VIOLET}]}]

// Como en la API: sin distinguir mayúsculas ni tildes, aunque la ñ sí es otra letra.
const sameKind = (a, b) => a.localeCompare(b, 'es', {sensitivity: 'base'}) === 0
/** El tipo que ya se llama así, de serie o propio. */
export const kindNamed = (name, types) => [...kinds, ...ownKinds(types)].find(k => sameKind(k.label, cleanName(name)))

/** Series de una gráfica: los tipos que hay, con los propios reunidos en Otros. */
export const kindSeries = (rows, types = []) =>
  typeSeries(rows, {types: kinds, other: OTHER, typeOf: i => i.kind, labelOf: kind => kindOf({kind}, types).label})
