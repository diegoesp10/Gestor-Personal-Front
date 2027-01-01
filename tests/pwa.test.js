import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {screens, startupImage, startupImages} from '../build/startupImages.js'
import {isIos} from '../src/pwa/device.js'

const inPublic = path => new URL('../public/' + path.replace(/^\//, ''), import.meta.url)
/** Ancho y alto de un PNG, de su cabecera. */
const pngSize = path => {
  const bytes = readFileSync(inPublic(path))
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
}

test('el manifiesto permite instalar la app y sus iconos miden lo que dice', () => {
  const manifest = JSON.parse(readFileSync(inPublic('manifest.webmanifest'), 'utf8'))
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.start_url, '/')
  for (const {src, sizes} of manifest.icons) assert.equal(pngSize(src).join('x'), sizes, src)
  for (const size of ['192x192', '512x512']) assert.ok(manifest.icons.some(icon => icon.sizes === size && icon.purpose === 'any'), size)
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'))
  // El nombre va bajo el icono: iOS corta los largos.
  assert.ok(manifest.short_name.length <= 12)
})

test('la página enlaza el manifiesto y el icono del iPhone', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(html, /<link rel="manifest" href="\/manifest\.webmanifest">/)
  assert.match(html, /viewport-fit=cover/)
  const [, icon] = html.match(/rel="apple-touch-icon" href="([^"]+)"/)
  assert.deepEqual(pngSize(icon), [180, 180])
})

test('cada iPhone tiene su imagen de arranque, del tamaño exacto de su pantalla', () => {
  for (const screen of screens) {
    const {file, width, height} = startupImage(screen)
    assert.ok(existsSync(inPublic(file)), file)
    assert.deepEqual(pngSize(file), [width, height], file)
  }
  const links = startupImages().transformIndexHtml()
  assert.equal(new Set(links.map(link => link.attrs.media)).size, screens.length)
})

test('reconoce un iPhone y un iPad', () => {
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'
  assert.ok(isIos({userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)', maxTouchPoints: 5}))
  assert.ok(isIos({userAgent: mac, maxTouchPoints: 5}))
  assert.ok(!isIos({userAgent: mac, maxTouchPoints: 0}))
  assert.ok(!isIos({userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', maxTouchPoints: 10}))
  assert.ok(!isIos({userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 9)', maxTouchPoints: 5}))
})

/** Service worker con una red y una caché de mentira. `visit` devuelve lo que contesta a una petición, o undefined si no la toca. */
function worker(network) {
  const listeners = {}
  const saved = new Map([['/offline.html', 'sin conexión'], ['/icons/icon-192.png', 'icono']])
  const self = {addEventListener: (type, listener) => { listeners[type] = listener }}
  const caches = {match: async request => saved.get(typeof request === 'string' ? request : new URL(request.url).pathname)}
  runInNewContext(readFileSync(inPublic('sw.js'), 'utf8'), {self, caches, URL, Response, Request, fetch: async () => network()})
  return (path, mode = 'navigate') => {
    let answer
    listeners.fetch({request: {url: 'https://gestor.test' + path, mode}, preloadResponse: Promise.resolve(undefined), respondWith: response => { answer = response }})
    return answer
  }
}
const noNetwork = () => { throw new TypeError('Failed to fetch') }

test('sin conexión o con el gestor apagado se ve la página propia', async () => {
  assert.equal(await worker(noNetwork)('/'), 'sin conexión')
  for (const status of [502, 503, 504, 521, 530]) assert.equal(await worker(() => ({status}))('/'), 'sin conexión', String(status))
  assert.equal(await worker(noNetwork)('/icons/icon-192.png', 'no-cors'), 'icono')
})

test('con conexión la página siempre sale del servidor', async () => {
  for (const status of [200, 304, 403, 404]) assert.deepEqual(await worker(() => ({status}))('/'), {status})
})

test('los datos no pasan por el service worker', () => {
  const visit = worker(noNetwork)
  assert.equal(visit('/api/expenses', 'cors'), undefined)
  assert.equal(visit('/api/expenses/1/receipts/2'), undefined)
  assert.equal(visit('/assets/index.js', 'cors'), undefined)
})
