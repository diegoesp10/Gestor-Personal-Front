// Service worker: hace que la web se pueda instalar como app y enseña una página propia cuando no se puede abrir.
// Solo guarda esa página y su icono, nunca datos del usuario: los movimientos siempre se piden al servidor.
// Lo registra src/pwa/register.js.
'use strict'

// Al cambiar offline.html o el icono hay que subir la versión, para que se vuelvan a guardar.
const CACHE = 'gestor-offline-v1'
const OFFLINE_URL = '/offline.html'
const FILES = [OFFLINE_URL, '/icons/icon-192.png']

// Lo que contestan Caddy y Cloudflare cuando no llegan al gestor, por ejemplo con el ordenador apagado.
const isDown = status => (status >= 502 && status <= 504) || (status >= 520 && status <= 530)

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'}))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name !== CACHE).map(name => caches.delete(name)))
    // La página se pide a la vez que arranca el service worker: abrir la app no tarda más por él.
    await self.registration.navigationPreload?.enable()
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const {request} = event
  const {pathname} = new URL(request.url)
  if (request.mode === 'navigate' && !pathname.startsWith('/api/')) event.respondWith(page(event))
  else if (FILES.includes(pathname)) event.respondWith(saved(request))
})

async function page(event) {
  try {
    const response = await event.preloadResponse ?? await fetch(event.request)
    if (!isDown(response.status)) return response
  } catch {
    // Sin conexión.
  }
  return await caches.match(OFFLINE_URL) ?? Response.error()
}

/** Lo que usa la página sin conexión: de la red si se puede. */
async function saved(request) {
  try {
    const response = await fetch(request)
    if (response.ok) return response
  } catch {
    // Sin conexión.
  }
  return await caches.match(request) ?? Response.error()
}
