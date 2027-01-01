import {months} from '../finance.js'
import {FOOTBALL, GYM, MATCH, PRACTICE, RUN} from './kinds.js'

const DAY_MS = 86_400_000
const WEEK_DAYS = 7
const sum = (rows, valueOf) => rows.reduce((n, row) => n + (valueOf(row) ?? 0), 0)

/** Fecha AAAA-MM-DD a una distancia en días de otra. */
export const addDays = (date, days) => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10)
/** Días desde el lunes: 0 en lunes y 6 en domingo. */
const weekday = date => (new Date(date).getUTCDay() + 6) % WEEK_DAYS
export const mondayOf = date => addDays(date, -weekday(date))

export const ofKind = (workouts, kind) => workouts.filter(w => w.kind === kind)
/** Los de un año y un mes. Con 0 no se filtra por ellos. */
export const inPeriod = (rows, year, m) =>
  rows.filter(r => (!year || +r.date.slice(0, 4) === year) && (!m || +r.date.slice(5, 7) === m))

export const totalSeconds = workouts => sum(workouts, w => w.seconds)

/** Semanas seguidas con algún entrenamiento, hasta la actual. Si en esta aún no hay ninguno, no corta la racha. */
export function weekStreak(workouts, today) {
  const weeks = new Set(workouts.map(w => mondayOf(w.date)))
  let week = mondayOf(today), streak = 0
  if (!weeks.has(week)) week = addDays(week, -WEEK_DAYS)
  for (; weeks.has(week); week = addDays(week, -WEEK_DAYS)) streak++
  return streak
}

export const thisWeek = (workouts, today) => {
  const monday = mondayOf(today), sunday = addDays(monday, WEEK_DAYS - 1)
  return workouts.filter(w => w.date >= monday && w.date <= sunday)
}

/** Semanas de un mes AAAA-MM, de lunes a domingo. Los días de otros meses son null. */
export function monthWeeks(month) {
  const first = month + '-01'
  const [y, m] = month.split('-').map(Number)
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells = [...Array(weekday(first)).fill(null), ...Array.from({length: days}, (_, i) => addDays(first, i))]
  while (cells.length % WEEK_DAYS) cells.push(null)
  return Array.from({length: cells.length / WEEK_DAYS}, (_, i) => cells.slice(i * WEEK_DAYS, (i + 1) * WEEK_DAYS))
}

/** Mes AAAA-MM anterior o siguiente. */
export function moveMonth(month, step) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + step, 1)).toISOString().slice(0, 7)
}
/** Mes por el que empieza el calendario: el elegido o, sin elegir, el actual o el último de un año pasado. */
export function startMonth(year, m, today) {
  if (!year || (!m && today.startsWith(year + '-'))) return today.slice(0, 7)
  return `${year}-${String(m || 12).padStart(2, '0')}`
}
export const monthName = month => `${months[+month.slice(5, 7) - 1]} ${month.slice(0, 4)}`

/** Cifras de fútbol. */
export function footballStats(workouts) {
  const rows = ofKind(workouts, FOOTBALL)
  const ofFootball = kind => {
    const found = rows.filter(w => w.football.kind === kind)
    return {count: found.length, seconds: totalSeconds(found)}
  }
  return {
    matches: ofFootball(MATCH),
    practices: ofFootball(PRACTICE),
    goals: sum(rows, w => w.football.goals),
    assists: sum(rows, w => w.football.assists),
    seconds: totalSeconds(rows),
  }
}

/** Cifras de las carreras. El ritmo medio es el de toda la distancia, no la media de los ritmos. */
export function runStats(workouts) {
  const rows = ofKind(workouts, RUN)
  const meters = sum(rows, w => w.run.meters), seconds = totalSeconds(rows)
  return {
    count: rows.length,
    meters,
    seconds,
    elevation: sum(rows, w => w.run.elevationMeters),
    longest: rows.reduce((best, w) => !best || w.run.meters > best.run.meters ? w : best, null),
    pace: meters ? Math.round(seconds / meters * 1000) : null,
  }
}

/** Nombre de una sesión cuando no se escribe ninguno. `muscles` son los grupos trabajados, del que más al que menos. */
export function defaultTitle({kind, football}, muscles = []) {
  if (kind === RUN) return 'Carrera'
  if (kind === FOOTBALL) return football?.kind === PRACTICE ? 'Entrenamiento de fútbol' : 'Partido'
  if (kind !== GYM || !muscles.length) return 'Gimnasio'
  const [first, second] = muscles
  if (!second) return first
  // Hay grupos que ya llevan una «y»: «Trapecio y cuello».
  const joint = muscles.length > 2 || [first, second].some(name => name.includes(' y ')) ? ', ' : ' y '
  return first + joint + second.toLowerCase() + (muscles.length > 2 ? ' y más' : '')
}
