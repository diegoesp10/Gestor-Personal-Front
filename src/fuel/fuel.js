import {total} from '../finance.js'

/** Suma un dato de Waylet, `savedCents` o `earnedCents`. Lo que no es un repostaje no suma. */
export const walletTotal = (rows, field) => rows.reduce((sum, e) => sum + (e.refuel?.[field] ?? 0), 0)

/** Cifras de los repostajes de Waylet. `discount` es el ahorro sobre lo que habría costado sin él. */
export function fuelStats(rows) {
  const refuels = rows.filter(e => e.refuel)
  const paid = total(refuels)
  const saved = walletTotal(refuels, 'savedCents')
  return {
    count: refuels.length,
    paid,
    saved,
    earned: walletTotal(refuels, 'earnedCents'),
    average: refuels.length ? Math.round(paid / refuels.length) : 0,
    discount: paid + saved ? saved / (paid + saved) : 0,
  }
}

/** Gasto por estación, de mayor a menor. Las que no entran en `limit` se juntan en una última fila, con `rest`. */
export function stationTotals(rows, limit = 6) {
  const byStation = Map.groupBy(rows.filter(e => e.refuel), e => e.refuel.station)
  const stations = [...byStation]
    .map(([name, rows]) => ({name, count: rows.length, paid: total(rows)}))
    .filter(s => s.paid)
    .sort((a, b) => b.paid - a.paid)
  // Una sola estación sobrante se muestra con su nombre: agruparla no ahorra espacio.
  if (stations.length <= limit + 1) return stations
  const rest = stations.slice(limit)
  const sum = key => rest.reduce((n, s) => n + s[key], 0)
  return [...stations.slice(0, limit), {name: `Otras ${rest.length} estaciones`, rest: true, count: sum('count'), paid: sum('paid')}]
}
