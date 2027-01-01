import test from 'node:test'
import assert from 'node:assert/strict'
import {credentialToJson, fromBase64Url, reasonOf, toBase64Url, toCreationOptions, toRequestOptions} from '../src/passkeys/webauthn.js'
import {addDevice, decline, isReady} from '../src/passkeys/passkeys.js'
import {deviceName} from '../src/pwa/device.js'

const bytes = (...values) => new Uint8Array(values)
const buffer = (...values) => bytes(...values).buffer

test('lo binario va y vuelve en base64url, sin relleno', () => {
  // 0xfb 0xff usa los dos signos que cambian respecto a base64, y cada largo lleva un relleno distinto.
  for (const values of [[], [251], [251, 255], [251, 255, 191], [0, 1, 2, 3]]) {
    const text = toBase64Url(buffer(...values))
    assert.match(text, /^[\w-]*$/)
    assert.deepEqual([...fromBase64Url(text)], values)
  }
  assert.equal(toBase64Url(buffer(251, 255)), '-_8')
})

test('las opciones para añadir un dispositivo llegan al navegador en binario', () => {
  const options = toCreationOptions({
    challenge: 'AQI', user: {id: 'Aw', name: 'diego', displayName: 'diego'}, rp: {id: 'gestor.test', name: 'gestor.test'},
    excludeCredentials: [{type: 'public-key', id: 'BAU'}], authenticatorSelection: {userVerification: 'required'}, extensions: null,
  })
  assert.deepEqual(options.challenge, bytes(1, 2))
  assert.deepEqual(options.user, {id: bytes(3), name: 'diego', displayName: 'diego'})
  assert.deepEqual(options.excludeCredentials, [{type: 'public-key', id: bytes(4, 5)}])
  assert.equal(options.authenticatorSelection.userVerification, 'required')
  // Un null no es lo que espera el navegador.
  assert.ok(!('extensions' in options))
})

test('para entrar no hace falta decir qué llaves valen', () => {
  const options = toRequestOptions({challenge: 'AQI', rpId: 'gestor.test', allowCredentials: [], userVerification: 'required'})
  assert.deepEqual(options, {challenge: bytes(1, 2), rpId: 'gestor.test', allowCredentials: [], userVerification: 'required'})
  assert.equal(toRequestOptions({challenge: 'AQI'}).allowCredentials, undefined)
})

test('la respuesta del dispositivo se manda como la espera la API', () => {
  const common = {id: 'BAU', rawId: buffer(4, 5), type: 'public-key'}
  assert.deepEqual(credentialToJson({...common, authenticatorAttachment: 'platform', response: {clientDataJSON: buffer(1), attestationObject: buffer(2), getTransports: () => ['internal']}}), {
    id: 'BAU', rawId: 'BAU', type: 'public-key', authenticatorAttachment: 'platform', clientExtensionResults: {},
    response: {clientDataJSON: 'AQ', attestationObject: 'Ag', transports: ['internal']},
  })
  const signed = credentialToJson({...common, response: {clientDataJSON: buffer(1), authenticatorData: buffer(2), signature: buffer(3), userHandle: buffer(4)}})
  assert.equal(signed.authenticatorAttachment, null)
  assert.deepEqual(signed.response, {clientDataJSON: 'AQ', authenticatorData: 'Ag', signature: 'Aw', userHandle: 'BA'})
  const anonymous = credentialToJson({...common, response: {clientDataJSON: buffer(1), authenticatorData: buffer(2), signature: buffer(3), userHandle: null}})
  assert.equal(anonymous.response.userHandle, null)
})

test('los fallos del navegador se explican en español', () => {
  assert.equal(reasonOf({name: 'InvalidStateError'}), 'Este dispositivo ya está añadido.')
  assert.match(reasonOf({name: 'NotAllowedError'}), /Inténtalo otra vez/)
  assert.match(reasonOf({name: 'OtroError'}), /no ha respondido/)
})

test('cada dispositivo tiene un nombre que se reconoce', () => {
  const names = {
    'iPhone': ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)', 5],
    'iPad': ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5],
    'Mac': ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0],
    'Móvil Android': ['Mozilla/5.0 (Linux; Android 16; Pixel 9)', 5],
    'Ordenador con Windows': ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10],
    'Ordenador': ['Mozilla/5.0 (X11; Linux x86_64)', 0],
  }
  for (const [name, [userAgent, maxTouchPoints]] of Object.entries(names)) assert.equal(deviceName({userAgent, maxTouchPoints}), name)
})

test('un dispositivo que ya tenía su llave queda listo; si solo se cancela, no', async t => {
  const stored = new Map()
  t.mock.method(globalThis, 'fetch', async () => Response.json({challengeId: 'x', options: {challenge: 'AQI', user: {id: 'Aw'}}}))
  const before = {localStorage: Object.getOwnPropertyDescriptor(globalThis, 'localStorage'), navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator')}
  t.after(() => { for (const [name, value] of Object.entries(before)) value ? Object.defineProperty(globalThis, name, value) : delete globalThis[name] })
  const define = (name, value) => Object.defineProperty(globalThis, name, {value, configurable: true})
  const failWith = name => define('navigator', {credentials: {create: async () => { throw Object.assign(new Error(name), {name}) }}})
  define('localStorage', {getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value), removeItem: key => stored.delete(key)})

  failWith('NotAllowedError')
  await assert.rejects(addDevice('clave'), /Inténtalo otra vez/)
  assert.equal(isReady(), false)

  decline()
  failWith('InvalidStateError')
  await assert.rejects(addDevice('clave'), /ya está añadido/)
  assert.equal(isReady(), true)
})
