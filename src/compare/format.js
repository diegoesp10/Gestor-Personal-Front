import {money} from '../finance.js'
import {TEAL, SKY, ORANGE, RED} from '../theme.js'

export const INCOME_COLOR = TEAL
export const EXPENSE_COLOR = ORANGE
const SURPLUS_COLOR = SKY
const DEFICIT_COLOR = RED

/** Azul si sobra dinero y rojo si falta. */
export const balanceColor = cents => cents < 0 ? DEFICIT_COLOR : SURPLUS_COLOR
export const balanceText = cents => cents < 0 ? 'text-red-700' : 'text-ink'
export const signed = cents => (cents > 0 ? '+' : '') + money(cents)
export const percent = n => (n * 100).toLocaleString('es-ES', {maximumFractionDigits: 1}) + ' %'

const now = new Date().toLocaleDateString('sv-SE')
/** El mes o el año actual, que aún puede cambiar. */
export const inProgress = key => now.startsWith(key)
