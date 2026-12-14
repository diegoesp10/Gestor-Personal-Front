import {formatDate, months, period, total} from './finance.js'

export const NONE = 'none'
export const DAY = 'day'
export const MONTH = 'month'
export const YEAR = 'year'

// Las fechas son AAAA-MM-DD: cada agrupación es un prefijo de la fecha.
const KEY_LENGTH = {[DAY]: 10, [MONTH]: 7, [YEAR]: 4}
const pad = n => String(n).padStart(2, '0')
const monthName = key => months[+key.slice(5, 7) - 1]

export const groupKey = (expense, grouping) => expense.date.slice(0, KEY_LENGTH[grouping])

export function groupLabel(key, grouping) {
  if (grouping === DAY) return formatDate(key)
  return grouping === MONTH ? `${monthName(key)} ${key.slice(0, 4)}` : key
}

/** Agrupa los gastos conservando su orden. Devuelve [{key, label, rows}]. */
export function groupRows(rows, grouping) {
  const byKey = Map.groupBy(rows, e => groupKey(e, grouping))
  return [...byKey].map(([key, rows]) => ({key, label: groupLabel(key, grouping), rows}))
}

function monthsBetween(first, last) {
  const keys = []
  let [y, m] = first.split('-').map(Number)
  for (let key = first; key <= last; key = `${y}-${pad(m)}`) {
    keys.push(key)
    if (++m > 12) { y++; m = 1 }
  }
  return keys
}

/**
 * Barras de la gráfica en orden, con los huecos a cero. Por día muestra el mes elegido completo
 * o, sin mes, solo los días con gastos. `short` es la etiqueta bajo la barra.
 */
export function chartBars(rows, grouping, year, month) {
  const dates = rows.map(e => e.date).sort()
  const bar = (key, short) => ({key, label: groupLabel(key, grouping), short})

  if (grouping === MONTH && year) return months.map((name, i) => bar(`${year}-${pad(i + 1)}`, name.slice(0, 3)))
  if (grouping === DAY && year && month) {
    const days = new Date(year, month, 0).getDate()
    return Array.from({length: days}, (_, i) => bar(`${year}-${pad(month)}-${pad(i + 1)}`, String(i + 1)))
  }
  if (!dates.length) return []

  const [first, last] = [dates[0], dates.at(-1)]
  if (grouping === YEAR) {
    const start = +first.slice(0, 4)
    return Array.from({length: +last.slice(0, 4) - start + 1}, (_, i) => bar(String(start + i), String(start + i)))
  }
  if (grouping === MONTH)
    return monthsBetween(first.slice(0, 7), last.slice(0, 7)).map(key => bar(key, `${monthName(key).slice(0, 3)} ${key.slice(2, 4)}`))
  return [...new Set(dates)].map(key => bar(key, `${key.slice(8)}/${key.slice(5, 7)}`))
}

/**
 * Lo que enseñan las gráficas: unidad, barra resaltada, movimientos y acumulado. Solo hay datos si los tiene el periodo elegido.
 * Por meses, un mes se ve resaltado dentro de su año, y el acumulado llega hasta él. `rows` son los de todas las fechas.
 */
export function chartView(rows, grouping, year, month) {
  const unit = grouping === NONE ? MONTH : grouping
  const chosen = period(rows, year, month)
  const upTo = year && month ? `${year}-${pad(month)}` : null
  const annual = upTo && total(chosen) ? period(rows, year) : chosen
  return {
    unit,
    selected: unit === YEAR && year ? String(year) : unit === MONTH ? upTo : null,
    rows: unit === MONTH ? annual : chosen,
    points: accumulated(upTo ? annual.filter(e => groupKey(e, MONTH) <= upTo) : chosen),
  }
}

/** Nombre del periodo elegido. Año o mes 0 es que no se ha elegido. */
export function periodLabel(year, month) {
  if (!month) return year ? String(year) : 'Todos los años'
  return year ? `${months[month - 1]} ${year}` : months[month - 1]
}

/** Dinero acumulado al final de cada mes, desde el primero con movimientos hasta el último. */
export function accumulated(rows) {
  const byMonth = new Map(groupRows(rows, MONTH).map(g => [g.key, total(g.rows)]))
  let sum = 0
  return chartBars(rows, MONTH, 0, 0).map(({key, label}) => ({key, label, cents: sum += byMonth.get(key) ?? 0}))
}
