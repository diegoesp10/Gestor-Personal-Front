import {BookOpen, Briefcase, Building2, Bus, Coffee, Dumbbell, Folder, Gamepad2, Gift, HandHeart, Laptop, Music, PawPrint, Phone, PiggyBank, Plane, Star, Wrench} from 'lucide-react'
import {customName, customValue, isCustom} from '../custom.js'

export const EXPENSE_AREA = 'Expense'
export const INCOME_AREA = 'Income'

/** Iconos para los menús propios. La clave es la que se guarda. */
export const icons = {
  folder: {Icon: Folder, label: 'Carpeta'}, star: {Icon: Star, label: 'Estrella'}, gift: {Icon: Gift, label: 'Regalo'},
  plane: {Icon: Plane, label: 'Viaje'}, bus: {Icon: Bus, label: 'Transporte'}, coffee: {Icon: Coffee, label: 'Café'},
  dumbbell: {Icon: Dumbbell, label: 'Deporte'}, gamepad: {Icon: Gamepad2, label: 'Juegos'}, music: {Icon: Music, label: 'Música'},
  book: {Icon: BookOpen, label: 'Estudios'}, laptop: {Icon: Laptop, label: 'Tecnología'}, phone: {Icon: Phone, label: 'Teléfono'},
  paw: {Icon: PawPrint, label: 'Mascota'}, care: {Icon: HandHeart, label: 'Cuidados'}, wrench: {Icon: Wrench, label: 'Reparaciones'},
  building: {Icon: Building2, label: 'Vivienda'}, briefcase: {Icon: Briefcase, label: 'Trabajo'}, savings: {Icon: PiggyBank, label: 'Ahorro'},
}
export const DEFAULT_ICON = 'folder'
export const iconOf = menu => (icons[menu.icon] ?? icons[DEFAULT_ICON]).Icon

export const menusOf = (menus, area) => menus.filter(m => m.area === area)

/** Opción de una categoría propia, con el icono de su menú si lo tiene. `style` es {Icon, color}. */
export function customOption(value, menus, style) {
  const menu = menus.find(m => customValue(m.name) === value)
  return {value, label: customName(value), ...style, ...(menu && {Icon: iconOf(menu)})}
}

/** Todas las categorías propias, las que tienen menú y las que solo aparecen en los movimientos. */
export const customOptionsOf = (values, menus, style) =>
  [...new Set([...menus.map(m => customValue(m.name)), ...values.filter(isCustom)])]
    .map(value => customOption(value, menus, style))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'))
