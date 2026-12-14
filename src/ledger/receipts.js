export const MAX_ITEMS = 5
const MiB = 1024 * 1024

export function safeUrl(text) {
  try {
    if (!/^https?:\/\//i.test(text) || /[\\\u0000-\u001f\u007f]/.test(text)) return null
    const url = new URL(text)
    if (url.username || url.password || url.href.length > 2048 || url.hostname.length > 180) return null
    return url.href
  } catch { return null }
}

export function validateReceipts(items) {
  if (items.length > MAX_ITEMS) return 'Puedes guardar hasta 5 tickets por gasto.'
  let total = 0
  for (const item of items) {
    if (item.url) {
      if (!safeUrl(item.url)) return 'Introduce un enlace completo que empiece por https:// o http://.'
      continue
    }
    const file = item.file ?? item
    if (!/\.(pdf|jpg|jpeg|png|webp)$/i.test(file.name) || file.name.length > 180)
      return 'Elige un PDF, JPG, PNG o WebP con un nombre de hasta 180 caracteres.'
    if (!file.size || file.size > 8 * MiB) return 'Cada archivo debe tener contenido y pesar como máximo 8 MB.'
    total += file.size
  }
  return total > 20 * MiB ? 'Los archivos de un gasto no pueden sumar más de 20 MB.' : ''
}

export function expensePayload(expense, original = [], items = []) {
  const remove = original.filter(r => !items.some(i => i.id === r.id)).map(r => r.id)
  const links = items.filter(i => !i.id && i.url).map(i => i.url)
  const files = items.filter(i => i.file).map(i => i.file)
  if (!remove.length && !links.length && !files.length) return expense
  const form = new FormData()
  form.set('payload', JSON.stringify({expense, remove, links}))
  for (const f of files) form.append('files', f)
  return form
}
