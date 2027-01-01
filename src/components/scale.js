const niceSteps = [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10]

/** Escalón redondo, en céntimos, para que `max` quepa en cuatro divisiones. Como poco, un euro. */
export function axisStep(max) {
  const raw = Math.max(100, max / 4)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  return niceSteps.find(n => n * magnitude >= raw) * magnitude
}

const LINES = 4
// Sin escalones con decimales: las marcas de este eje no empiezan en cero y serían difíciles de leer.
const rangeSteps = [1, 2, 3, 5, 10]

/**
 * Eje ajustado a los valores, sin llegar al cero, para ver cambios pequeños en algo que nunca baja tanto, como el peso o el ritmo.
 * `minStep` es el escalón más fino. Devuelve lo mismo que `axisScale`.
 */
export function rangeScale(values, minStep = 0.5) {
  const min = Math.min(...values), max = Math.max(...values)
  const raw = Math.max(minStep, (max - min) / (LINES - 1))
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = rangeSteps.find(n => n * magnitude >= raw - 1e-9) * magnitude
  const from = Math.floor(min / step)
  const count = Math.max(LINES, Math.ceil(max / step) - from)
  return {
    ticks: Array.from({length: count + 1}, (_, i) => (from + i) * step),
    y: value => (value / step - from) / count * 100,
  }
}

/**
 * Eje que siempre incluye el cero. Devuelve las marcas, en céntimos, y `y`, que da la altura de un valor en tanto por ciento.
 * Sin negativos tiene cuatro divisiones; con ellos, las que hagan falta a cada lado.
 */
export function axisScale(values) {
  const min = Math.min(0, ...values), max = Math.max(0, ...values)
  const step = axisStep(max - min)
  const from = Math.floor(min / step), to = min < 0 ? Math.ceil(max / step) : 4
  return {
    ticks: Array.from({length: to - from + 1}, (_, i) => (from + i) * step),
    y: value => (value / step - from) / (to - from) * 100,
  }
}
