import {formatDate, parseCents} from '../finance.js'
import {MAX_AMOUNT} from '../components/amounts.js'

export const NO_AMOUNTS = {min: '', max: ''}

/** Franjas habituales. Los dos importes van incluidos, como los que se escriben a mano. */
export const AMOUNT_BANDS = [{min: '', max: '20'}, {min: '20', max: '50'}, {min: '50', max: '100'}, {min: '100', max: '500'}, {min: '500', max: ''}]

/** Lo escrito en los campos de importe, en céntimos. Un campo vacío no filtra. */
export const amountCriteria = ({min, max}) => ({minCents: min && parseCents(min), maxCents: max && parseCents(max)})
export const sameAmounts = (a, b) => ['min', 'max'].every(key => a[key] === b[key] || (a[key] && b[key] && parseCents(a[key]) === parseCents(b[key])))

/** Por qué no se puede buscar entre esos importes, o vacío si se puede. */
export function amountError(amounts) {
  const {minCents, maxCents} = amountCriteria(amounts)
  if (minCents > MAX_AMOUNT || maxCents > MAX_AMOUNT) return 'El importe es demasiado alto.'
  return minCents && maxCents && minCents > maxCents ? 'El importe «desde» no puede ser mayor que el de «hasta».' : ''
}

// Los céntimos solo se enseñan si los hay.
const euros = text => (parseCents(text) / 100).toLocaleString('es-ES', {minimumFractionDigits: 2, trailingZeroDisplay: 'stripIfInteger'})
const between = (from, to, show, unit = '') => from && to ? `${show(from)} – ${show(to)}${unit}` : from ? `Desde ${show(from)}${unit}` : `Hasta ${show(to)}${unit}`
export const amountsLabel = ({min, max}) => between(min, max, euros, ' €')
export const datesLabel = ({from, to}) => from === to ? formatDate(from) : between(from, to, formatDate)

/*
 * Campos de opciones de una tabla: [{key, label, options: [{value, label, Icon, color}], single?}].
 * Lo elegido es {[key]: [valores]}: un movimiento sale si cumple todos los campos, y cada uno con cualquiera de sus valores.
 */
export const NO_PICKS = {}

/** Lo elegido al pulsar una opción: la pone o la quita. En un campo `single` sustituye a la que hubiera. */
export function togglePick(picked, {key, single}, value) {
  const values = picked[key] ?? []
  return {...picked, [key]: values.includes(value) ? values.filter(v => v !== value) : single ? [value] : [...values, value]}
}

/** Las opciones elegidas de los campos que se ven, cada una con su campo. */
export const pickedOptions = (fields, picked) =>
  fields.flatMap(field => field.options.filter(o => picked[field.key]?.includes(o.value)).map(option => ({field, option})))
