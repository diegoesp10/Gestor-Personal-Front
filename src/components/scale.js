const niceSteps = [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10]

/** Escalón redondo, en céntimos, para que `max` quepa en cuatro divisiones. Como poco, un euro. */
export function axisStep(max) {
  const raw = Math.max(100, max / 4)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  return niceSteps.find(n => n * magnitude >= raw) * magnitude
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
