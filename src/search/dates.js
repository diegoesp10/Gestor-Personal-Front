import {addDays} from '../finance.js'
import {today} from '../latest/latest.js'
import {MAX_DATE, MIN_DATE} from './search.js'

// Campos de las fechas entre las que se busca.
export const FROM = 'from'
export const TO = 'to'

/** Fecha escrita a mano, como 14/12/2026, 14-12-2026 o 14122026, en AAAA-MM-DD. Null si aún no lo es. */
export function parseDate(text) {
  const [, day, month, year] = /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})$/.exec(text.trim()) ?? /^(\d\d)(\d\d)(\d{4})$/.exec(text.trim()) ?? []
  if (!year) return null
  const date = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-')
  // Un día que no existe, como el 31 de febrero, pasaría al mes siguiente.
  const exists = !Number.isNaN(Date.parse(date)) && addDays(date, 0) === date
  return exists && date >= MIN_DATE && date <= MAX_DATE ? date : null
}

/**
 * Fechas al pulsar un día del calendario para uno de los dos campos, y el que se elige después, si queda alguno.
 * Un «hasta» anterior a «desde» empieza otra vez por ese día.
 */
export function pickDay({from, to}, field, date) {
  if (field === FROM) return {range: {from: date, to: to >= date ? to : ''}, next: TO}
  if (from && date < from) return {range: {from: date, to: ''}, next: TO}
  return {range: {from, to: date}, next: null}
}

/** Periodos habituales: [{label, range}]. */
export function datePresets(now = today()) {
  const [year, month] = now.split('-').map(Number)
  const firstOf = month => new Date(Date.UTC(year, month - 1)).toISOString().slice(0, 10)
  const wholeMonth = month => ({from: firstOf(month), to: addDays(firstOf(month + 1), -1)})
  return [
    {label: 'Hoy', range: {from: now, to: now}},
    {label: 'Últimos 7 días', range: {from: addDays(now, -6), to: now}},
    {label: 'Este mes', range: wholeMonth(month)},
    {label: 'Mes pasado', range: wholeMonth(month - 1)},
    {label: 'Este año', range: {from: `${year}-01-01`, to: `${year}-12-31`}},
  ]
}
export const sameRange = (a, b) => a.from === b.from && a.to === b.to
