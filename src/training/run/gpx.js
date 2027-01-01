const EARTH_RADIUS = 6_371_000
// Por debajo de esta velocidad se está parado: el GPS nunca se queda quieto del todo.
const MIN_SPEED = 0.5
// El GPS sube y baja un poco aunque el suelo sea llano: solo cuenta lo que pasa de esta diferencia.
const MIN_CLIMB = 3
export const MAX_FILE_BYTES = 30 * 1024 * 1024

const radians = degrees => degrees * Math.PI / 180

/** Metros entre dos puntos {lat, lon}. */
export function distance(a, b) {
  const h = Math.sin(radians(b.lat - a.lat) / 2) ** 2
    + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(radians(b.lon - a.lon) / 2) ** 2
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h))
}

function climbed(elevations) {
  if (!elevations.length) return null
  let low = elevations[0], total = 0
  for (const height of elevations) {
    if (height - low >= MIN_CLIMB) {
      total += height - low
      low = height
    } else if (height < low) low = height
  }
  return Math.round(total)
}

/**
 * Resumen de un recorrido. `tracks` son sus tramos, y cada uno una lista de puntos {lat, lon, time, elevation?, heartRate?},
 * con la hora en milisegundos. El tiempo es en movimiento, como el que enseña Strava.
 */
export function summarize(tracks) {
  let meters = 0, moving = 0
  for (const points of tracks) {
    for (let i = 1; i < points.length; i++) {
      const step = distance(points[i - 1], points[i]), seconds = (points[i].time - points[i - 1].time) / 1000
      meters += step
      if (seconds > 0 && step / seconds >= MIN_SPEED) moving += seconds
    }
  }
  const points = tracks.flat()
  const rates = points.map(p => p.heartRate).filter(Boolean)
  return {
    start: points[0]?.time ?? null,
    meters: Math.round(meters),
    seconds: Math.round(moving),
    elevationMeters: climbed(points.map(p => p.elevation).filter(Number.isFinite)),
    averageHeartRate: rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : null,
    maxHeartRate: rates.length ? Math.max(...rates) : null,
  }
}

const childText = (node, name) => node.getElementsByTagNameNS('*', name)[0]?.textContent.trim()
const numberIn = (node, name) => {
  const text = childText(node, name)
  return text ? Number(text) : undefined
}

/** Lee un GPX, como el que exporta Strava: {title, start, meters, seconds, ...}. El archivo no sale del navegador. */
export function readGpx(text) {
  const xml = new DOMParser().parseFromString(text, 'application/xml')
  if (xml.querySelector('parsererror') || xml.documentElement.localName !== 'gpx') throw new Error('El archivo no es un GPX válido.')
  const tracks = [...xml.getElementsByTagNameNS('*', 'trkseg')].map(segment => [...segment.getElementsByTagNameNS('*', 'trkpt')].map(point => ({
    lat: Number(point.getAttribute('lat')),
    lon: Number(point.getAttribute('lon')),
    time: Date.parse(childText(point, 'time')),
    elevation: numberIn(point, 'ele'),
    heartRate: numberIn(point, 'hr'),
  })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon) && Number.isFinite(p.time)))
  const summary = summarize(tracks)
  if (!summary.meters || !summary.seconds) throw new Error('El archivo no tiene un recorrido con distancia y horas.')
  const track = xml.getElementsByTagNameNS('*', 'trk')[0]
  return {...summary, title: (track && childText(track, 'name')) || ''}
}

const pad = n => String(n).padStart(2, '0')
/** Fecha y hora locales de un instante: {date: 'AAAA-MM-DD', time: 'HH:MM'}. */
export function localStart(instant) {
  const d = new Date(instant)
  return {date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}`}
}
/** Identifica la carrera por cuándo empezó: el mismo archivo no se puede guardar dos veces. */
export const importId = start => 'gpx:' + new Date(start).toISOString()
