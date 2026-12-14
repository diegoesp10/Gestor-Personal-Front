// Categorías y tipos con nombre propio: se guardan como «Otros: nombre», igual en gastos que en ingresos.
const PREFIX = 'Otros: '
export const CUSTOM_NAME_LENGTH = 33
export const customValue = name => PREFIX + name
export const isCustom = value => typeof value === 'string' && value.startsWith(PREFIX)
export const customName = value => value.slice(PREFIX.length)

/** Texto sin mayúsculas ni tildes, para comparar nombres. */
export const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const cleanName = text => text.trim().replace(/\s+/g, ' ')
export const sameName = (a, b) => cleanName(a).toLocaleLowerCase('es') === cleanName(b).toLocaleLowerCase('es')
