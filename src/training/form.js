import {today} from '../latest/latest.js'
import {exercisesPayload, exercisesToForm, muscleNames} from './gym/gym.js'
import {FOOTBALL, GYM, MATCH, RUN} from './kinds.js'
import {defaultTitle} from './training.js'
import {joinSeconds, numberOf, splitSeconds, textOf} from './units.js'

/** Una carrera se mide al segundo; lo demás, en horas y minutos. */
export const unitsOf = kind => kind === RUN ? ['h', 'min', 's'] : ['h', 'min']

/** Formulario vacío de una sesión. */
export const emptyForm = (kind, date = today()) => ({
  kind, date, time: '', title: '', notes: '', feeling: null, duration: splitSeconds(null, unitsOf(kind)),
  exercises: [], football: {kind: MATCH, goals: '', assists: ''}, run: {km: '', elevation: '', averageHeartRate: '', maxHeartRate: ''}, externalId: null,
})

/** Una sesión guardada como la edita el formulario, donde todo es texto. */
export const workoutToForm = ({id, kind, date, time, title, notes, seconds, feeling, exercises, football, run}) => ({
  ...emptyForm(kind, date), id, title, feeling, time: time?.slice(0, 5) ?? '', notes: notes ?? '',
  duration: splitSeconds(seconds, unitsOf(kind)),
  exercises: exercisesToForm(exercises),
  ...(football && {football: {kind: football.kind, goals: textOf(football.goals || null), assists: textOf(football.assists || null)}}),
  ...(run && {run: runToForm(run)}),
})

export const runToForm = ({meters, elevationMeters, averageHeartRate, maxHeartRate}) => ({
  km: textOf(meters / 1000), elevation: textOf(elevationMeters), averageHeartRate: textOf(averageHeartRate), maxHeartRate: textOf(maxHeartRate),
})

/** Sesión nueva, hoy, con los mismos ejercicios, pesos y repeticiones que otra. */
export const repeatForm = workout => ({...emptyForm(workout.kind), title: workout.title, exercises: exercisesToForm(workout.exercises, true)})

/** Metros de una distancia en kilómetros, con coma o punto. */
export const metersOf = km => Math.round((numberOf(km) ?? 0) * 1000)

/** El formulario como lo espera la API. Lanza un error, con un texto para el usuario, si falta algo. `exercises` es el catálogo. */
export function workoutPayload(form, exercises) {
  const {kind, date, time, notes, feeling, duration, football, run, externalId} = form
  const byId = new Map(exercises.map(e => [e.id, e]))
  const done = kind === GYM ? exercisesPayload(form.exercises, {measureOf: id => byId.get(id)?.measure, nameOf: id => byId.get(id)?.name}) : null
  const seconds = joinSeconds(duration), meters = metersOf(run.km)
  if (kind === RUN && !meters) throw new Error('Escribe la distancia.')
  if (kind === RUN && !seconds) throw new Error('Escribe cuánto has tardado.')
  return {
    kind, date, time: time ? time + ':00' : null, notes: notes.trim() || null, seconds, feeling,
    title: form.title.trim() || defaultTitle(form, done ? muscleNames({kind, exercises: done}, exercises) : []),
    exercises: done,
    football: kind === FOOTBALL ? {kind: football.kind, goals: numberOf(football.goals) ?? 0, assists: numberOf(football.assists) ?? 0} : null,
    run: kind === RUN ? {
      meters, elevationMeters: numberOf(run.elevation), averageHeartRate: numberOf(run.averageHeartRate), maxHeartRate: numberOf(run.maxHeartRate),
    } : null,
    ...(!form.id && {externalId}),
  }
}
