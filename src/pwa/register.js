/** Registra el service worker (public/sw.js) cuando la página ya ha cargado. En desarrollo no: taparía los cortes de Vite. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  // Sin él, la web funciona igual: solo falta la página sin conexión.
  const register = () => navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).catch(() => {})
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, {once: true})
}
