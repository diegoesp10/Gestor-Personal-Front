import {Car, CreditCard, Droplet, HeartPulse, House, ShoppingBag, Ticket, Utensils, Wifi, Zap} from 'lucide-react'
import {cats, group, groups} from './finance.js'

const icons = [CreditCard, House, Zap, Droplet, Wifi, Utensils, Car, Ticket, HeartPulse, ShoppingBag]
export const colors = ['#6859e9', '#62c9ad', '#ffb772', '#70b8fa', '#fb8a9e', '#c29afa', '#aace53', '#bd9475', '#63c7d1', '#8c9aaa']

export function categoryStyle(category) {
  const i = cats.indexOf(category)
  return {Icon: icons[i] ?? ShoppingBag, color: colors[i] ?? colors.at(-1)}
}

const option = category => {
  const {Icon, color} = categoryStyle(category)
  return {value: category, label: category, Icon, color}
}

// Agrupadas igual que el menú: Tarjeta, Hogar y Secundarios.
export const categoryGroups = groups.map((label, i) => ({
  label,
  options: cats.filter(category => group({category}) === i).map(option),
}))
