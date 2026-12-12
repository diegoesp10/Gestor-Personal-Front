import {Car, CreditCard, Droplet, HeartPulse, House, Shirt, ShoppingBag, Ticket, Utensils, Wifi, Zap} from 'lucide-react'
import {CARD, cats, group, groups} from './finance.js'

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

const labels = {[CARD]: 'Total de tarjeta'}

/** Estilo de cada grupo de categorías, en el mismo orden que `groups`. */
export const groupStyles = [styles[CARD], styles.Alquiler, styles.Comida, {Icon: ShoppingBag, color: styles.Ropa.color}]
  .map((style, i) => ({...style, label: groups[i]}))

export const categoryOptions = cats.map(value => ({value, label: labels[value] ?? value, ...styles[value]}))
export const categoryOf = expense => categoryOptions.find(o => o.value === expense.category)

/** Opciones para los desplegables. El total de tarjeta, que es un caso especial, va al final. */
export const categoryGroups = [1, 2, 3, 0].map(i => ({
  label: groups[i],
  options: categoryOptions.filter(({value}) => group({category: value}) === i),
}))
