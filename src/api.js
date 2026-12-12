const messages = {
  400: 'Revisa los datos e inténtalo de nuevo.',
  429: 'Demasiados intentos. Espera un minuto.',
}

export class ApiError extends Error {
  constructor(status) {
    super(messages[status] ?? `No se pudo completar la operación (${status}).`)
    this.status = status
  }
}

export const isSignedOut = error => error instanceof ApiError && error.status === 401

export async function api(url, method = 'GET', body) {
  const response = await fetch('/api/' + url, {
    method,
    headers: {'X-Gestor': '1', 'Content-Type': 'application/json'},
    body: body && JSON.stringify(body),
  })
  if (!response.ok) throw new ApiError(response.status)
  if (response.status !== 204) return response.json()
}
