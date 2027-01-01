const DAY_MS = 86_400_000
const relative = new Intl.RelativeTimeFormat('es', {numeric: 'auto'})

/** Fecha de hoy en el equipo del usuario, AAAA-MM-DD. */
export const today = () => new Date().toLocaleDateString('sv-SE')

/** Cuánto hace de una fecha AAAA-MM-DD: «hoy», «ayer», «hace 6 días», «hace 3 meses»… */
export function timeAgo(date, now = today()) {
  const days = Math.round((Date.parse(now) - Date.parse(date)) / DAY_MS)
  if (days < 60) return relative.format(-days, 'day')
  return days < 730 ? relative.format(-Math.floor(days / 30.44), 'month') : relative.format(-Math.floor(days / 365.25), 'year')
}

/** Separa los últimos ingresos de los últimos gastos. `movements` llega de la API, del más reciente al más antiguo. */
export const latestOf = movements => ({income: movements.filter(m => m.isIncome), expense: movements.filter(m => !m.isIncome)})
