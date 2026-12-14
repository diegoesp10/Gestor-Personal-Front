import test from 'node:test'
import assert from 'node:assert/strict'
import {api, ApiError, isSignedOut, reasonsOf} from '../src/api.js'

const answer = (status, body, type = 'application/problem+json') => {
  globalThis.fetch = async () => new Response(body && JSON.stringify(body), {status, headers: {'Content-Type': type}})
}

test('un dato rechazado enseña el motivo de cada campo y el código', async () => {
  answer(400, {title: 'Hay datos que no son válidos.', errors: {cents: ['El importe debe ser un número.'], date: ['La fecha no es válida.']}})
  await assert.rejects(api('expenses', 'POST', {}), {status: 400, message: 'El importe debe ser un número. La fecha no es válida. (error 400)'})
})

test('sin motivos por campo usa el título y, si no hay, un texto según el código', async () => {
  assert.equal(reasonsOf({title: 'Demasiado grande.'}), 'Demasiado grande.')
  assert.equal(new ApiError(429).message, 'Demasiados intentos. Espera un minuto. (error 429)')
  answer(400, null, 'text/plain')
  await assert.rejects(api('expenses'), {message: 'Revisa los datos e inténtalo de nuevo. (error 400)'})
})

test('un fallo del servidor no enseña detalles y un 401 cierra la sesión', async () => {
  answer(500, {title: 'Detalle interno'})
  await assert.rejects(api('expenses'), {message: 'No se pudo completar la operación. (error 500)'})
  assert.ok(isSignedOut(new ApiError(401)))
})
