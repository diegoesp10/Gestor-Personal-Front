const number = (n, decimals) => n.toLocaleString('es-ES', {maximumFractionDigits: decimals, useGrouping: 'always'})
const pad = n => String(n).padStart(2, '0')

export const kilos = n => number(n, 2) + ' kg'
export const km = meters => number(meters / 1000, 2) + ' km'

/** Duración redondeada al minuto: «1 h 05 min», «45 min». Por debajo del minuto, en segundos. */
export function duration(seconds) {
  if (seconds < 60) return seconds + ' s'
  const minutes = Math.round(seconds / 60), h = Math.floor(minutes / 60), m = minutes % 60
  if (!h) return m + ' min'
  return m ? `${h} h ${pad(m)} min` : h + ' h'
}

/** Tiempo exacto: «1:02:05», «25:30». */
export function clock(seconds) {
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = Math.round(seconds % 60)
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

/** Segundos por kilómetro. */
export const paceOf = (seconds, meters) => Math.round(seconds / meters * 1000)
export const pace = secondsPerKm => clock(secondsPerKm) + ' /km'

const UNIT_SECONDS = {h: 3600, min: 60, s: 1}

/** Reparte unos segundos en los campos de un formulario, `units`, de mayor a menor. Sin segundos, vacíos. */
export function splitSeconds(seconds, units) {
  let rest = seconds
  return Object.fromEntries(units.map(unit => {
    if (!seconds) return [unit, '']
    const n = Math.floor(rest / UNIT_SECONDS[unit])
    rest -= n * UNIT_SECONDS[unit]
    return [unit, n || unit === units.at(-1) ? String(n) : '']
  }))
}

/** Segundos de esos campos, o null si no hay ninguno escrito. */
export function joinSeconds(parts) {
  const total = Object.entries(parts).reduce((sum, [unit, text]) => sum + (Number(text) || 0) * UNIT_SECONDS[unit], 0)
  return total || null
}

/** Número de un campo de texto, con coma o punto. Null si está vacío. */
export const numberOf = text => String(text ?? '').trim() === '' ? null : Number(String(text).trim().replace(',', '.'))
/** Valor guardado como lo espera un campo numérico. */
export const textOf = n => n === null || n === undefined ? '' : String(n)
