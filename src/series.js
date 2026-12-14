import {isCustom} from './custom.js'
import {total} from './finance.js'

/**
 * Series de una gráfica: los tipos de `types` que hay en los movimientos, con los propios reunidos en `other` para no gastar más colores.
 * `typeOf(movimiento)` da su tipo y `labelOf(tipo)` el nombre de uno propio.
 */
export function typeSeries(rows, {types, other, typeOf, labelOf}) {
  return types
    .map(type => ({...type, has: row => typeOf(row) === type.value || (type.value === other && isCustom(typeOf(row)))}))
    .filter(series => total(rows.filter(series.has)) > 0)
    .map(series => {
      // Si todo lo que hay en Otros es de un solo tipo propio, lleva su nombre.
      const own = series.value === other ? new Set(rows.filter(series.has).map(typeOf)) : new Set()
      return own.size === 1 ? {...series, label: labelOf([...own][0])} : series
    })
}
