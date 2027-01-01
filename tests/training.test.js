import test from 'node:test'
import assert from 'node:assert/strict'
import {composition, latest, signed} from '../src/training/body/body.js'
import {emptyForm, repeatForm, workoutPayload, workoutToForm} from '../src/training/form.js'
import {exerciseProgress, lastTime, newExercise, pickerGroups, setsByMuscle, setText, volume} from '../src/training/gym/gym.js'
import {FOOTBALL, GYM, MATCH, PRACTICE, RUN} from '../src/training/kinds.js'
import {summarize} from '../src/training/run/gpx.js'
import {defaultTitle, footballStats, inPeriod, monthWeeks, moveMonth, runStats, startMonth, weekStreak} from '../src/training/training.js'
import {clock, duration, joinSeconds, numberOf, splitSeconds} from '../src/training/units.js'
import {rangeScale} from '../src/components/scale.js'

// Datos inventados: los reales no se guardan en el repositorio.
const exercises = [
  {id: 101, name: 'Press de banca', muscle: 'Chest', measure: 'Reps', equipment: ['Barbell', 'Dumbbell']},
  {id: 201, name: 'Dominadas', muscle: 'Back', measure: 'Reps', equipment: ['Bodyweight']},
  {id: 1301, name: 'Plancha', muscle: 'Abs', measure: 'Time', equipment: ['Bodyweight']},
  {id: 801, name: 'Extensión de cuádriceps', muscle: 'Quads', measure: 'Reps', equipment: ['Machine']},
]
const set = (reps, kilos = null, seconds = null) => ({id: 1, reps, kilos, seconds})
const session = (id, kind, date, values) => ({id, kind, date, time: null, title: 'Sesión', notes: null, seconds: null, feeling: null, exercises: [], football: null, run: null, ...values})
const bench = (...sets) => ({id: 5, exerciseId: 101, equipment: 'Barbell', sets})
// Del más reciente al más antiguo, como los devuelve la API.
const workouts = [
  session(6, RUN, '2027-01-20', {seconds: 3000, run: {meters: 10000, elevationMeters: 50}}),
  session(5, GYM, '2027-01-13', {exercises: [bench(set(8, 60), set(6, 65)), {id: 6, exerciseId: 201, equipment: 'Bodyweight', sets: [set(10)]}]}),
  session(4, FOOTBALL, '2027-01-10', {seconds: 5400, football: {kind: MATCH, goals: 2, assists: 1}}),
  session(3, FOOTBALL, '2027-01-08', {seconds: 3600, football: {kind: PRACTICE, goals: 0, assists: 0}}),
  session(2, GYM, '2027-01-04', {exercises: [bench(set(10, 50))]}),
  session(1, RUN, '2026-12-20', {seconds: 1500, run: {meters: 5000, elevationMeters: null}}),
]

test('escribe duraciones y marcas', () => {
  assert.deepEqual([45, 2700, 3900, 7200, 3599].map(duration), ['45 s', '45 min', '1 h 05 min', '2 h', '1 h'])
  assert.deepEqual([90, 3725].map(clock), ['1:30', '1:02:05'])
})

test('reparte los segundos en campos y los vuelve a juntar', () => {
  assert.deepEqual(splitSeconds(3725, ['h', 'min', 's']), {h: '1', min: '2', s: '5'})
  assert.deepEqual(splitSeconds(3600, ['h', 'min']), {h: '1', min: '0'})
  assert.deepEqual(splitSeconds(null, ['min', 's']), {min: '', s: ''})
  assert.equal(joinSeconds({h: '1', min: '2', s: '5'}), 3725)
  assert.equal(joinSeconds({min: '', s: ''}), null)
  assert.deepEqual(['82,5', '82.5', ' ', null].map(numberOf), [82.5, 82.5, null, null])
})

test('un mes empieza en lunes y completa las semanas', () => {
  const weeks = monthWeeks('2027-01')
  assert.deepEqual(weeks[0], [null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03'])
  assert.deepEqual(weeks.at(-1).at(-1), '2027-01-31')
  assert.ok(weeks.every(w => w.length === 7))
  assert.deepEqual([moveMonth('2027-01', -1), moveMonth('2027-12', 1)], ['2026-12', '2028-01'])
  assert.deepEqual([[2027, 0], [2027, 3], [2026, 0], [0, 0]].map(([y, m]) => startMonth(y, m, '2027-01-21')), ['2027-01', '2027-03', '2026-12', '2027-01'])
})

test('cuenta las semanas seguidas sin cortar por la que acaba de empezar', () => {
  assert.equal(weekStreak(workouts, '2027-01-21'), 3)
  assert.equal(weekStreak(workouts, '2027-01-26'), 3)
  assert.equal(weekStreak(workouts, '2027-02-05'), 0)
})

test('resume fútbol y carreras del periodo', () => {
  assert.deepEqual(footballStats(workouts), {matches: {count: 1, seconds: 5400}, practices: {count: 1, seconds: 3600}, goals: 2, assists: 1, seconds: 9000})
  assert.equal(runStats(inPeriod(workouts, 2027, 1)).count, 1)
  const {meters, pace, longest, elevation} = runStats(workouts)
  assert.deepEqual([meters, pace, longest.id, elevation], [15000, 300, 6, 50])
  assert.equal(runStats([]).pace, null)
})

test('suma el peso movido y reparte las series por músculo', () => {
  assert.equal(volume(workouts[1]), 8 * 60 + 6 * 65)
  assert.deepEqual(setsByMuscle(workouts, exercises), [{muscle: 'Chest', sets: 3}, {muscle: 'Back', sets: 1}])
  assert.deepEqual([set(8, 62.5), set(12), set(null, null, 90), set(null, 10, 60)].map(setText), ['62,5 kg × 8', '12 reps', '1:30', '10 kg · 1:00'])
})

test('el progreso es la mejor serie de cada día y separa la forma de hacerlo', () => {
  const other = session(7, GYM, '2027-01-21', {exercises: [{...bench(set(10, 22)), equipment: 'Dumbbell'}]})
  const [first, ...rest] = exerciseProgress([other, ...workouts], exercises)
  assert.equal(first.label, 'Press de banca · Barra')
  assert.deepEqual(first.points.map(p => p.value), [50, 65])
  assert.equal(first.best.key, '2027-01-13')
  assert.deepEqual(rest.map(p => p.metric.label), ['Repeticiones máximas', 'Peso máximo'])
})

test('recuerda la última vez sin contar la sesión que se edita', () => {
  assert.equal(lastTime(workouts, bench()).date, '2027-01-13')
  assert.equal(lastTime(workouts, bench(), 5).date, '2027-01-04')
  assert.equal(lastTime(workouts, {...bench(), equipment: 'Dumbbell'}), null)
})

test('el buscador ignora tildes, busca por músculo y empieza por lo más usado', () => {
  const names = groups => groups.map(g => [g.label, g.items.map(e => e.id)])
  assert.deepEqual(names(pickerGroups(exercises, workouts))[0], ['Los que más haces', [101, 201]])
  assert.deepEqual(names(pickerGroups(exercises, workouts, {query: 'cuadriceps EXT'})), [['Cuádriceps', [801]]])
  assert.deepEqual(names(pickerGroups(exercises, workouts, {query: 'press mancuernas'})), [['Pecho', [101]]])
  const copenhagen = {id: 1101, name: 'Plancha Copenhague', muscle: 'Hips', measure: 'Time', equipment: ['Bodyweight']}
  assert.deepEqual(names(pickerGroups([copenhagen, ...exercises], workouts, {query: 'plancha'})), [['Abdomen', [1301]], ['Aductores y abductores', [1101]]])
  assert.deepEqual(['press mancuernas', 'press', ''].map(q => newExercise(exercises[0], q).equipment), ['Dumbbell', 'Barbell', 'Barbell'])
  assert.deepEqual(names(pickerGroups(exercises, workouts, {muscle: 'Abs'})), [['Abdomen', [1301]]])
  assert.deepEqual(pickerGroups(exercises, workouts, {query: 'zumba'}), [])
})

test('prepara una sesión de gimnasio y descarta las series vacías', () => {
  const row = newExercise(exercises[0])
  const form = {...emptyForm(GYM, '2027-01-02'), exercises: [{...row, sets: [{...row.sets[0], reps: '8', kilos: '62,5'}, {...row.sets[0]}]}]}
  const body = workoutPayload(form, exercises)
  assert.deepEqual(body.exercises, [{id: null, exerciseId: 101, equipment: 'Barbell', sets: [{id: null, reps: 8, seconds: null, kilos: 62.5}]}])
  assert.deepEqual([body.title, body.football, body.run], ['Pecho', null, null])
  assert.throws(() => workoutPayload({...form, exercises: []}, exercises), /al menos un ejercicio/)
  assert.throws(() => workoutPayload({...form, exercises: [row]}, exercises), /Escribe alguna serie/)
  assert.throws(() => workoutPayload({...form, exercises: [{...row, sets: [{...row.sets[0], kilos: '60'}]}]}, exercises), /cuántas repeticiones/)
})

test('nombra la sesión por los músculos trabajados', () => {
  const titles = [['Pecho'], ['Pecho', 'Tríceps'], ['Pecho', 'Aductores y abductores'], ['Pecho', 'Hombro', 'Tríceps'], []].map(m => defaultTitle({kind: GYM}, m))
  assert.deepEqual(titles, ['Pecho', 'Pecho y tríceps', 'Pecho, aductores y abductores', 'Pecho, hombro y más', 'Gimnasio'])
})

test('una carrera exige distancia y tiempo', () => {
  const form = emptyForm(RUN, '2027-01-02')
  assert.throws(() => workoutPayload(form, exercises), /distancia/)
  assert.throws(() => workoutPayload({...form, run: {...form.run, km: '5'}}, exercises), /cuánto has tardado/)
  const {run, seconds, exercises: none} = workoutPayload({...form, run: {...form.run, km: '5,25'}, duration: {h: '', min: '25', s: '30'}}, exercises)
  assert.deepEqual([run.meters, seconds, none], [5250, 1530, null])
})

test('editar conserva los Id y repetir los quita', () => {
  const edited = workoutPayload(workoutToForm(workouts[1]), exercises)
  assert.deepEqual([edited.exercises[0].id, edited.exercises[0].sets[0].id, 'externalId' in edited], [5, 1, false])
  const copy = workoutPayload(repeatForm(workouts[1]), exercises)
  assert.deepEqual([copy.exercises[0].id, copy.exercises[0].sets[1].id, copy.exercises[0].sets[1].kilos], [null, null, 65])
})

test('resume un recorrido sin contar las paradas ni el ruido del desnivel', () => {
  // Un grado de latitud son unos 111,2 km: cada paso, unos 11 metros en 4 segundos.
  const step = (i, time, elevation) => ({lat: 40 + i * 0.0001, lon: -3, time: time * 1000, elevation, heartRate: 140 + i})
  const track = [step(0, 0, 100), step(1, 4, 101), step(2, 8, 100), step(2, 308, 100), step(3, 312, 106)]
  const {meters, seconds, elevationMeters, averageHeartRate, maxHeartRate, start} = summarize([track])
  assert.deepEqual([meters, seconds, elevationMeters, averageHeartRate, maxHeartRate, start], [33, 12, 6, 142, 143, 0])
  assert.equal(summarize([]).meters, 0)
})

test('compara el peso con el primero y separa la grasa', () => {
  const measures = [{date: '2027-02-01', kilos: 78.5, fatPercent: 20}, {date: '2027-01-15', kilos: null, fatPercent: 21}, {date: '2027-01-01', kilos: 80, fatPercent: null}]
  const weight = latest(measures, 'kilos')
  assert.deepEqual([weight.value, weight.change, weight.since], [78.5, -1.5, '2027-01-01'])
  assert.equal(signed(weight.change, n => n + ' kg'), '−1.5 kg')
  assert.deepEqual(composition(measures[0]), {fat: 15.7, lean: 62.8})
  assert.equal(composition(measures[2]), null)
})

test('el eje ajustado contiene todos los valores', () => {
  for (const values of [[80], [78.2, 80.4], [300, 372], [50, 100]]) {
    const {ticks, y} = rangeScale(values)
    assert.ok(values.every(v => y(v) >= 0 && y(v) <= 100), values.join())
    assert.ok(Math.abs(y(ticks[0])) < 1e-9 && Math.abs(y(ticks.at(-1)) - 100) < 1e-9)
  }
})
