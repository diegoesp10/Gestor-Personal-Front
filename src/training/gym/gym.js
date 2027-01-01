import {fold} from '../../custom.js'
import {formatDate} from '../../finance.js'
import {GYM} from '../kinds.js'
import {ofKind} from '../training.js'
import {clock, kilos, numberOf, splitSeconds, joinSeconds, textOf} from '../units.js'
import {BODYWEIGHT, equipmentLabel, muscleLabel, muscles} from './muscles.js'

export const TIME = 'Time'
export const SET_UNITS = ['min', 's']

const setsOf = workout => workout.exercises.flatMap(e => e.sets)
/** Kilos movidos: peso por repeticiones. Lo que se hace sin peso o por tiempo no suma. */
export const volume = workout => setsOf(workout).reduce((n, s) => n + (s.kilos ?? 0) * (s.reps ?? 0), 0)

export function gymStats(workouts) {
  const rows = ofKind(workouts, GYM)
  return {
    count: rows.length,
    volume: rows.reduce((n, w) => n + volume(w), 0),
    sets: rows.reduce((n, w) => n + setsOf(w).length, 0),
    exercises: new Set(rows.flatMap(w => w.exercises.map(e => e.exerciseId))).size,
  }
}

/** Series por grupo muscular, de más a menos: [{muscle, sets}]. `exercises` es el catálogo. */
export function setsByMuscle(workouts, exercises) {
  const muscleOf = new Map(exercises.map(e => [e.id, e.muscle]))
  const count = new Map()
  for (const {exerciseId, sets} of ofKind(workouts, GYM).flatMap(w => w.exercises)) {
    const muscle = muscleOf.get(exerciseId)
    count.set(muscle, (count.get(muscle) ?? 0) + sets.length)
  }
  return [...count].map(([muscle, sets]) => ({muscle, sets})).sort((a, b) => b.sets - a.sets)
}
/** Nombres de los grupos trabajados en una sesión, del que más al que menos. */
export const muscleNames = (workout, exercises) => setsByMuscle([workout], exercises).map(m => muscleLabel(m.muscle))

/** Una serie en texto: «60 kg × 10», «12 reps», «1:30». */
export function setText({reps, seconds, kilos: weight}) {
  if (seconds) return (weight ? kilos(weight) + ' · ' : '') + clock(seconds)
  return weight ? `${kilos(weight)} × ${reps}` : reps + ' reps'
}

/** Un mismo ejercicio con barra y con mancuernas no se puede comparar: cada forma de hacerlo lleva su progreso. */
export const progressKey = ({exerciseId, equipment}) => exerciseId + '|' + equipment

// Lo que mide el progreso: el peso si lo hay y, si no, las repeticiones o el tiempo.
const metrics = {
  kilos: {label: 'Peso máximo', valueOf: s => s.kilos, format: kilos, minStep: 1},
  reps: {label: 'Repeticiones máximas', valueOf: s => s.reps, format: n => Math.round(n) + ' reps', minStep: 1},
  seconds: {label: 'Tiempo máximo', valueOf: s => s.seconds, format: clock, minStep: 15},
}
const metricOf = sets => sets.some(s => s.kilos) ? metrics.kilos : sets.some(s => s.reps) ? metrics.reps : metrics.seconds

/**
 * Progreso de cada ejercicio, de los que más se hacen a los que menos: [{key, label, metric, points, sets, best}].
 * Cada punto es la mejor serie de un día, y `best`, la mejor de todas.
 */
export function exerciseProgress(workouts, exercises) {
  const nameOf = new Map(exercises.map(e => [e.id, e.name]))
  const done = ofKind(workouts, GYM).flatMap(w => w.exercises.map(e => ({...e, date: w.date})))
  return [...Map.groupBy(done, progressKey)].map(([key, rows]) => {
    const metric = metricOf(rows.flatMap(r => r.sets))
    const points = [...Map.groupBy(rows, r => r.date)]
      .map(([date, rows]) => {
        const value = Math.max(...rows.flatMap(r => r.sets).map(s => metric.valueOf(s) ?? 0))
        return {key: date, label: formatDate(date), at: Date.parse(date), value}
      })
      .sort((a, b) => a.at - b.at)
    return {
      key, metric, points, sets: rows.reduce((n, r) => n + r.sets.length, 0),
      label: `${nameOf.get(rows[0].exerciseId)} · ${equipmentLabel(rows[0].equipment)}`,
      best: points.reduce((best, p) => p.value > best.value ? p : best),
    }
  }).sort((a, b) => b.points.length - a.points.length || b.sets - a.sets || a.label.localeCompare(b.label, 'es'))
}

/** La última vez que se hizo un ejercicio de esa forma, sin contar la sesión `except`: {date, sets}. Los entrenamientos llegan del más reciente al más antiguo. */
export function lastTime(workouts, exercise, except) {
  for (const workout of ofKind(workouts, GYM)) {
    if (workout.id === except) continue
    const found = workout.exercises.find(e => progressKey(e) === progressKey(exercise))
    if (found) return {date: workout.date, sets: found.sets}
  }
  return null
}

const FAVORITES = 8
const wordsOf = text => fold(text).split(/\s+/).filter(Boolean)
/**
 * Catálogo por grupos para elegir: [{label, items}]. Sin buscar nada ni elegir músculo, empieza por los que más se hacen.
 * `query` busca en el nombre, en el músculo y en la forma de hacerlo, sin distinguir tildes ni mayúsculas.
 * Lo que empieza por lo buscado va antes: con «plancha», la plancha y luego sus variantes de otros músculos.
 */
export function pickerGroups(exercises, workouts, {query = '', muscle = ''} = {}) {
  const words = wordsOf(query)
  const found = exercises.filter(e => {
    const text = fold([e.name, muscleLabel(e.muscle), ...e.equipment.map(equipmentLabel)].join(' '))
    return (!muscle || e.muscle === muscle) && words.every(word => text.includes(word))
  })
  const text = words.join(' ')
  const rank = ({name}) => fold(name) === text ? 0 : fold(name).startsWith(text) ? 1 : 2
  const groups = muscles
    .map(m => ({label: m.label, items: found.filter(e => e.muscle === m.value).sort((a, b) => rank(a) - rank(b))}))
    .sort((a, b) => Math.min(...a.items.map(rank)) - Math.min(...b.items.map(rank)) || 0)
  if (!words.length && !muscle) {
    const times = Map.groupBy(ofKind(workouts, GYM).flatMap(w => w.exercises), e => e.exerciseId)
    const items = found.filter(e => times.has(e.id)).sort((a, b) => times.get(b.id).length - times.get(a.id).length).slice(0, FAVORITES)
    groups.unshift({label: 'Los que más haces', items})
  }
  return groups.filter(g => g.items.length)
}

// Los campos del formulario son texto; `key` identifica cada fila en pantalla aunque aún no esté guardada.
let nextKey = 0
const withKey = row => ({...row, key: ++nextKey})
/** Filas recuperadas del navegador: las claves de otra visita podrían repetirse. */
export const rekey = exercises => exercises.map(e => withKey({...e, sets: e.sets.map(withKey)}))
export const emptySet = () => withKey({reps: '', kilos: '', time: splitSeconds(null, SET_UNITS)})
/** Serie nueva con los valores de otra, que es lo normal al repetir. */
export const copySet = ({reps, kilos, time}) => withKey({reps, kilos, time: {...time}})

/** Forma de hacerlo que se ha escrito al buscar, como en «press banca mancuernas», o la más habitual. */
function equipmentIn(query, {equipment}) {
  const words = wordsOf(query)
  const named = equipment.map(value => [value, wordsOf(equipmentLabel(value))]).filter(([, label]) => label.every(word => words.includes(word)))
  // «Barra Z» también contiene «Barra»: gana el nombre más completo.
  return named.sort(([, a], [, b]) => b.length - a.length)[0]?.[0] ?? equipment[0]
}
/** Ejercicio recién elegido, con una serie en blanco. `query` es lo que se buscó. */
export const newExercise = (exercise, query = '') => withKey({exerciseId: exercise.id, equipment: equipmentIn(query, exercise), sets: [emptySet()]})

/** Ejercicios guardados como los edita el formulario. Con `copy` son para otra sesión y no conservan su Id. */
export const exercisesToForm = (exercises, copy = false) => exercises.map(({id, exerciseId, equipment, sets}) => withKey({
  id: copy ? null : id, exerciseId, equipment,
  sets: sets.map(s => withKey({id: copy ? null : s.id, reps: textOf(s.reps), kilos: textOf(s.kilos), time: splitSeconds(s.seconds, SET_UNITS)})),
}))

const isBlank = ({reps, kilos, time}) => !reps && !kilos && !joinSeconds(time)

/**
 * Ejercicios del formulario como los espera la API. Las series en blanco se descartan y las incompletas son un error.
 * `measureOf(id)` dice si el ejercicio se cuenta por tiempo.
 */
export function exercisesPayload(rows, {measureOf, nameOf}) {
  if (!rows.length) throw new Error('Añade al menos un ejercicio.')
  return rows.map(({id, exerciseId, equipment, sets}) => {
    const timed = measureOf(exerciseId) === TIME
    const filled = sets.filter(s => !isBlank(s))
    if (!filled.length) throw new Error(`Escribe alguna serie de «${nameOf(exerciseId)}» o quítalo.`)
    return {
      id: id ?? null, exerciseId, equipment,
      sets: filled.map(s => {
        const reps = timed ? null : numberOf(s.reps), seconds = timed ? joinSeconds(s.time) : null
        if (!reps && !seconds) throw new Error(`Falta ${timed ? 'el tiempo' : 'cuántas repeticiones'} en una serie de «${nameOf(exerciseId)}».`)
        return {id: s.id ?? null, reps, seconds, kilos: numberOf(s.kilos)}
      }),
    }
  })
}

/** Con peso corporal, los kilos son lo que se añade. */
export const weightLabel = equipment => equipment === BODYWEIGHT ? 'Lastre (kg)' : 'Peso (kg)'
