import {formatDate} from '../../finance.js'
import {BROWN, CYAN, ORANGE, PINK, SKY, TEAL, VIOLET} from '../../theme.js'
import {kilos} from '../units.js'

const decimal = n => n.toLocaleString('es-ES', {maximumFractionDigits: 1})
const cm = n => decimal(n) + ' cm'
const percent = n => decimal(n) + ' %'

/** Lo que se puede apuntar de un día. `max` y `min` son los límites de la API, y `change` escribe una diferencia si no se escribe como el valor. */
export const metrics = [
  {value: 'kilos', label: 'Peso', unit: 'kg', format: kilos, color: VIOLET, min: 20, max: 400, step: 0.05},
  {value: 'fatPercent', label: 'Grasa', unit: '%', format: percent, change: n => decimal(n) + ' puntos', color: ORANGE, min: 1, max: 80, step: 0.1},
  {value: 'muscleKilos', label: 'Músculo', unit: 'kg', format: kilos, color: TEAL, min: 5, max: 200, step: 0.05},
  {value: 'waistCm', label: 'Cintura', unit: 'cm', format: cm, color: SKY, min: 10, max: 300, step: 0.1},
  {value: 'chestCm', label: 'Pecho', unit: 'cm', format: cm, color: PINK, min: 10, max: 300, step: 0.1},
  {value: 'armCm', label: 'Brazo', unit: 'cm', format: cm, color: BROWN, min: 10, max: 300, step: 0.1},
  {value: 'thighCm', label: 'Muslo', unit: 'cm', format: cm, color: CYAN, min: 10, max: 300, step: 0.1},
]

/** Evolución de un dato, del día más antiguo al más reciente. */
export const series = (measures, metric) => measures
  .filter(m => m[metric] !== null)
  .map(m => ({key: m.date, label: formatDate(m.date), at: Date.parse(m.date), value: m[metric]}))
  .sort((a, b) => a.at - b.at)

/** Último valor de un dato y cuánto ha cambiado desde el primero: {value, date, change, since}. Null si no hay ninguno. */
export function latest(measures, metric) {
  const points = series(measures, metric)
  if (!points.length) return null
  const first = points[0], last = points.at(-1)
  return {value: last.value, date: last.key, change: points.length > 1 ? last.value - first.value : null, since: first.key}
}

/** Cambio con su signo: «+1,2 kg», «−0,5 kg». */
export const signed = (n, format) => (n > 0 ? '+' : n < 0 ? '−' : '') + format(Math.abs(Math.round(n * 100) / 100))

/** Reparto del peso en grasa y lo demás, cuando un día tiene las dos cosas. */
export function composition({kilos: weight, fatPercent}) {
  if (weight === null || fatPercent === null) return null
  const fat = Math.round(weight * fatPercent) / 100
  return {fat, lean: Math.round((weight - fat) * 100) / 100}
}
