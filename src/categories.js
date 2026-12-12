import {Car, CreditCard, Droplet, HeartPulse, House, Shirt, ShoppingBag, Ticket, Utensils, Wifi, Zap} from 'lucide-react'
import {CARD, cardLabel, cats, group, groups, total} from './finance.js'

const styles = {
  [CARD]: {Icon: CreditCard, color: '#6859e9'},
  Alquiler: {Icon: House, color: '#62c9ad'},
  Energía: {Icon: Zap, color: '#ffb772'},
  Agua: {Icon: Droplet, color: '#70b8fa'},
  Internet: {Icon: Wifi, color: '#fb8a9e'},
  Comida: {Icon: Utensils, color: '#ef7f45'},
  Ropa: {Icon: Shirt, color: '#c29afa'},
  Ocio: {Icon: Ticket, color: '#bd9475'},
  Transporte: {Icon: Car, color: '#aace53'},
  Salud: {Icon: HeartPulse, color: '#63c7d1'},
  Otros: {Icon: ShoppingBag, color: '#8c9aaa'},
}
const cardColors = ['#6859e9', '#3b82f6', '#d65db1', '#0f9f8f', '#e0763a', '#8b5cf6']
const UNASSIGNED_COLOR = '#a5a1c9'

/** Estilo de cada sección, en el mismo orden que `groups`. */
export const groupStyles = [styles[CARD], styles.Alquiler, styles.Comida, {Icon: ShoppingBag, color: styles.Ropa.color}]
  .map((style, i) => ({...style, label: groups[i]}))

// Una opción es una categoría o, en los gastos de tarjeta, la tarjeta concreta. «Tarjeta» a secas es sin asignar.
const CARD_PREFIX = 'tarjeta:'
const cardValue = id => CARD_PREFIX + id

export const optionOf = expense => expense.cardId ? cardValue(expense.cardId) : expense.category

export const fromOption = value => value.startsWith(CARD_PREFIX)
  ? {category: CARD, cardId: Number(value.slice(CARD_PREFIX.length))}
  : {category: value, cardId: null}

export const cardOption = (card, index) =>
  ({value: cardValue(card.id), label: cardLabel(card), Icon: CreditCard, color: cardColors[index % cardColors.length]})

/** Opciones para los desplegables, agrupadas igual que el menú. */
export function optionGroups(cards) {
  return groups.map((label, i) => {
    const options = cats.filter(category => group({category}) === i).map(value => ({value, label: value, ...styles[value]}))
    if (i > 0 || !cards.length) return {label, options}
    const unassigned = {...options[0], label: 'Tarjeta sin asignar', color: UNASSIGNED_COLOR}
    return {label, options: [...cards.map(cardOption), unassigned]}
  })
}

/** Total de cada opción con gasto. */
export const totalsByOption = (rows, half, options) => options
  .map(option => ({...option, n: total(rows.filter(e => optionOf(e) === option.value), half)}))
  .filter(part => part.n)
