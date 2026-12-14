import {total} from './finance.js'

const MAX_PARTS = 8
const REST_COLOR = '#a3abbd'
// Cuánto color conserva cada concepto del mismo tipo, del mayor al menor.
const TINTS = [100, 62, 38, 24]

/** Movimientos por concepto, de mayor a menor. `sample` es uno de ellos, para saber su tipo. Los que no suman nada no salen. */
export const sourcesOf = rows => [...Map.groupBy(rows, r => r.title)]
  .map(([name, rows]) => ({name, sample: rows[0], cents: total(rows), count: rows.length}))
  .filter(s => s.cents > 0)
  .sort((a, b) => b.cents - a.cents)

/** Conceptos para el gráfico circular. `colorOf(movimiento)` da el color de su tipo; a partir del octavo se juntan en uno, sin `sample`. */
export function sourceParts(rows, colorOf) {
  const sources = sourcesOf(rows)
  const shown = sources.length > MAX_PARTS ? sources.slice(0, MAX_PARTS - 1) : sources
  const rest = sources.slice(shown.length)
  const used = new Map()
  const parts = shown.map(({name, ...source}) => {
    const color = colorOf(source.sample)
    const nth = used.get(color) ?? 0
    used.set(color, nth + 1)
    return {...source, key: name, label: name,
      color: nth ? `color-mix(in srgb, ${color} ${TINTS[Math.min(nth, TINTS.length - 1)]}%, white)` : color}
  })
  if (!rest.length) return parts
  const sum = key => rest.reduce((n, s) => n + s[key], 0)
  return [...parts, {key: '', label: `Otros ${rest.length} conceptos`, count: sum('count'), cents: sum('cents'), color: REST_COLOR}]
}
