import React, {useState} from 'react'
import {ChevronDown, Pencil, Repeat} from 'lucide-react'
import {Pager} from '../components/Pager.jsx'
import {formatDate} from '../finance.js'
import {timeAgo} from '../latest/latest.js'
import {usePageSize} from '../search/usePageSize.js'
import {setText, volume} from './gym/gym.js'
import {equipmentLabel} from './gym/muscles.js'
import {feelingOf, FOOTBALL, GYM, kindOf, MATCH, RUN} from './kinds.js'
import {clock, duration, kilos, km, pace, paceOf} from './units.js'

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

/** La cifra que resume una sesión, y lo que la acompaña debajo. */
function summary(workout) {
  const {kind, seconds, exercises, football, run} = workout
  if (kind === RUN) return [km(run.meters), pace(paceOf(seconds, run.meters))]
  if (kind === FOOTBALL && football.kind === MATCH) return [plural(football.goals, 'gol', 'goles'), plural(football.assists, 'asistencia', 'asistencias')]
  const time = seconds ? duration(seconds) : ''
  if (kind === FOOTBALL) return [time || 'Entrenamiento', '']
  const moved = volume(workout)
  return [moved ? kilos(moved) : plural(exercises.length, 'ejercicio', 'ejercicios'), time]
}

/** Sesiones, de la más reciente a la más antigua. Al pulsar una se ve entera, y desde ahí se edita o se repite. */
export function WorkoutList({title, workouts, exercises, empty, onEdit, onRepeat}) {
  const [page, setPage] = useState(0)
  const [size, setSize] = usePageSize()
  const [open, setOpen] = useState(null)
  const pages = Math.max(1, Math.ceil(workouts.length / size)), current = Math.min(page, pages - 1)
  return (
    <section className="panel overflow-hidden self-start">
      <div className="flex flex-wrap items-center gap-2 p-5 sm:px-6"><h2>{title}</h2><span className="chip">{workouts.length}</span>
        {workouts.length > size && <div className="ml-auto"><Pager page={current} pages={pages} onChange={setPage} size={size} onSize={setSize}/></div>}
      </div>
      {workouts.length ? <ul>{workouts.slice(current * size, (current + 1) * size).map(workout => (
        <WorkoutRow key={workout.id} workout={workout} exercises={exercises} open={open === workout.id} onToggle={() => setOpen(open === workout.id ? null : workout.id)}
          onEdit={() => onEdit(workout)} onRepeat={() => onRepeat(workout)}/>
      ))}</ul> : <p className="muted px-5 sm:px-6 pb-6">{empty}</p>}
    </section>
  )
}

function WorkoutRow({workout, exercises, open, onToggle, onEdit, onRepeat}) {
  const {Icon, color} = kindOf(workout)
  const [value, note] = summary(workout)
  return (
    <li className="border-t border-line">
      <button className="session-row" aria-expanded={open} onClick={onToggle}>
        <span className="symbol" style={{'--tone': color}}><Icon/></span>
        <span className="min-w-0 grow"><span className="block font-semibold truncate">{workout.title}</span>
          <span className="muted block truncate">{[formatDate(workout.date), timeAgo(workout.date)].join(' · ')}</span></span>
        <span className="text-right whitespace-nowrap"><b className="block font-semibold tabular-nums">{value}</b><span className="muted">{note}</span></span>
        <ChevronDown className={'shrink-0 text-faint transition-transform ' + (open ? 'rotate-180' : '')}/>
      </button>
      {open && <WorkoutDetail {...{workout, exercises, onEdit, onRepeat}}/>}
    </li>
  )
}

function WorkoutDetail({workout, exercises, onEdit, onRepeat}) {
  const {kind, seconds, notes, run, imported, createdAt, updatedAt} = workout
  const nameOf = new Map(exercises.map(e => [e.id, e.name]))
  const feeling = feelingOf(workout)
  const facts = [
    workout.time && ['Hora', workout.time.slice(0, 5)],
    seconds && [kind === RUN ? 'Tiempo' : 'Duración', kind === RUN ? clock(seconds) : duration(seconds)],
    run?.elevationMeters != null && ['Desnivel', run.elevationMeters + ' m'],
    run?.averageHeartRate && ['Pulsaciones medias', run.averageHeartRate],
    run?.maxHeartRate && ['Pulsaciones máximas', run.maxHeartRate],
    feeling && ['Sensaciones', feeling.label],
  ].filter(Boolean)
  return (
    <div className="px-5 sm:pl-19 sm:pr-6 pb-5 grid gap-3">
      {facts.length > 0 && <dl className="flex flex-wrap gap-x-6 gap-y-2">{facts.map(([name, value]) => <div key={name}><dt className="text-xs text-soft">{name}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>}
      {kind === GYM && <ul className="grid gap-2">{workout.exercises.map(e => (
        <li key={e.id}><p className="font-medium">{nameOf.get(e.exerciseId)} <span className="muted font-normal">· {equipmentLabel(e.equipment)}</span></p>
          <p className="flex flex-wrap gap-1.5 mt-1">{e.sets.map(s => <span key={s.id} className="chip tabular-nums">{setText(s)}</span>)}</p></li>
      ))}</ul>}
      {notes && <p className="whitespace-pre-line break-words">{notes}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn" onClick={onEdit}><Pencil/>Editar</button>
        {kind === GYM && <button className="btn" onClick={onRepeat}><Repeat/>Repetir hoy</button>}
        <small className="text-xs text-faint sm:ml-auto">{recordText(createdAt, updatedAt, imported)}</small>
      </div>
    </div>
  )
}

const moment = date => new Date(date).toLocaleString('es-ES', {dateStyle: 'short', timeStyle: 'short'})
/** Cuándo se apuntó y cuándo se cambió por última vez. */
const recordText = (createdAt, updatedAt, imported) =>
  `${imported ? 'Importada' : 'Apuntada'} el ${moment(createdAt)}` + (updatedAt === createdAt ? '' : ` · Cambiada el ${moment(updatedAt)}`)
