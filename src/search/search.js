import {fold} from '../custom.js'

export const MAX_QUERY = 100
const MAX_PAGE_SIZE = 200

export const terms = query => query.split(/\s+/).filter(t => t && t !== '#')

/** Texto que busca un concepto por su nombre: una almohadilla en él no es un hashtag. */
export const conceptQuery = title => terms(title).map(t => t.replace(/^#+/, '')).filter(Boolean).join(' ')

/** Hashtag de un tipo: sin mayúsculas y con guiones en lugar de espacios. */
export const tagOf = option => '#' + (option.tag ?? option.label).toLocaleLowerCase('es').replace(/\s+/g, '-')

/** Tipos cuyo hashtag empieza por lo escrito, sin distinguir tildes. */
export const matchTag = (term, options) => options.filter(o => fold(tagOf(o)).startsWith(fold(term)))

/** Parámetros de una búsqueda. Descarta los vacíos y repite los que son listas. */
export function searchParams(criteria) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(criteria))
    for (const item of [value].flat()) if (item !== undefined && item !== null && item !== '' && item !== 0) params.append(key, item)
  return params
}

/** Todo lo encontrado, página a página, para exportarlo. `request` es la función `api`. */
export async function searchAll(request, path, criteria) {
  const rows = []
  for (let page = 0, pages = 1; page < pages; page++) {
    const params = searchParams({...criteria, pageSize: MAX_PAGE_SIZE})
    params.set('page', page)
    const result = await request(`${path}?${params}`)
    rows.push(...result.items)
    pages = result.pages
  }
  return rows
}

// Columnas por las que ordena la API.
export const BY_DATE = 'Date'
export const BY_TITLE = 'Title'
export const BY_TYPE = 'Type'
export const BY_AMOUNT = 'Amount'

/** Lo más reciente primero. */
export const DEFAULT_SORT = {by: BY_DATE, desc: true}

/** Orden al pulsar una cabecera: otra vez la misma, al revés. Fechas e importes empiezan por lo mayor; los textos, por la A. */
export const nextSort = (sort, by) => ({by, desc: sort.by === by ? !sort.desc : by === BY_DATE || by === BY_AMOUNT})

export const NO_RANGE = {from: '', to: ''}
export const MIN_DATE = '1900-01-01'
export const MAX_DATE = '2100-12-31'
const inLimits = date => !date || (date >= MIN_DATE && date <= MAX_DATE)

/** Por qué no se puede buscar entre esas fechas, o vacío si se puede. */
export function rangeError({from, to}) {
  if (!inLimits(from) || !inLimits(to)) return 'Escribe el año con cuatro cifras.'
  return from && to && from > to ? 'La fecha «desde» no puede ser posterior a la de «hasta».' : ''
}

// Las mismas formas que entiende la API: 14/12/2026, 2026-12-14, 12/2026 y 14/12.
const WITH_YEAR = /^(\d{4}[/-]\d{1,2}[/-]\d{1,2}|(\d{1,2}[/-])?\d{1,2}[/-]\d{4})$/
const WITHOUT_YEAR = /^\d{1,2}[/-]\d{1,2}$/

/** Periodo en el que se busca. Las fechas que se piden en la tabla mandan sobre el año y el mes elegidos en la página. */
export function searchPeriod({year, month}, query, {from, to}) {
  const words = terms(query)
  if (from || to) return {from, to}
  if (words.some(w => WITH_YEAR.test(w))) return {}
  return words.some(w => WITHOUT_YEAR.test(w)) ? {year} : {year, month}
}
