const messages = {
  400: 'Revisa los datos e inténtalo de nuevo.',
  413: 'Los datos enviados son demasiado grandes.',
  415: 'El formato de los datos no es válido.',
  429: 'Demasiados intentos. Espera un minuto.',
}

/** Motivos que da la API al rechazar unos datos: uno por campo. Vacío si no los explica. */
export const reasonsOf = problem => Object.values(problem?.errors ?? {}).flat().join(' ') || problem?.title || ''

export class ApiError extends Error {
  /** @param problem Cuerpo de la respuesta, si explica el error. */
  constructor(status, problem) {
    super(`${reasonsOf(problem) || messages[status] || 'No se pudo completar la operación.'} (error ${status})`)
    this.status = status
  }
}

export const isSignedOut = error => error instanceof ApiError && error.status === 401

const isProblem = response => response.headers.get('Content-Type')?.startsWith('application/problem+json')

export async function api(url, method = 'GET', body, signal) {
  const multipart = body instanceof FormData
  const response = await fetch('/api/' + url, {
    method,
    signal,
    headers: multipart ? {'X-Gestor': '1'} : {'X-Gestor': '1', 'Content-Type': 'application/json'},
    body: multipart ? body : body && JSON.stringify(body),
  })
  if (!response.ok) {
    // Los fallos del servidor no traen un motivo útil para el usuario: solo los de los datos enviados.
    const explained = response.status < 500 && isProblem(response)
    throw new ApiError(response.status, explained ? await response.json().catch(() => null) : null)
  }
  if (response.status !== 204) return response.json()
}

/** Un archivo de la API, con el nombre que se le da. */
export async function apiFile(url, name) {
  const response = await fetch('/api/' + url)
  if (!response.ok) throw new ApiError(response.status)
  return new File([await response.blob()], name, {type: response.headers.get('Content-Type')})
}
