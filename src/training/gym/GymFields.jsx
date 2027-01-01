import React from 'react'
import {Plus, Trash2, X} from 'lucide-react'
import {formatDate} from '../../finance.js'
import {DurationField} from '../DurationField.jsx'
import {NumberField} from '../NumberField.jsx'
import {copySet, lastTime, setText, TIME, weightLabel} from './gym.js'
import {equipment as allEquipment, equipmentLabel, muscleLabel} from './muscles.js'

/** Intro pasa al campo siguiente: si enviara el formulario, guardaría la sesión a medio entrenar. */
function nextField(event) {
  if (event.key !== 'Enter' || event.target.tagName !== 'INPUT') return
  event.preventDefault()
  const fields = [...event.currentTarget.querySelectorAll('input')]
  fields[fields.indexOf(event.target) + 1]?.focus()
}

/**
 * Ejercicios de una sesión, con sus series. `value` son las filas del formulario y `exercises` el catálogo.
 * `workoutId` es la sesión que se edita, para no compararla consigo misma, y `added`, la clave del ejercicio recién elegido, que se empieza a rellenar.
 */
export function GymFields({workouts, exercises, workoutId, added, value, onChange, onAdd}) {
  const byId = new Map(exercises.map(e => [e.id, e]))
  const change = (row, values) => onChange(value.map(r => r === row ? {...r, ...values} : r))
  return (
    <div className="mt-4" onKeyDown={nextField}>
      <span className="font-semibold">Ejercicios</span>
      <ul className="grid grid-cols-1 gap-3 mt-2">
        {value.map(row => (
          <ExerciseFields key={row.key} row={row} exercise={byId.get(row.exerciseId)} previous={lastTime(workouts, row, workoutId)} focused={row.key === added}
            onChange={values => change(row, values)} onRemove={() => onChange(value.filter(r => r !== row))}/>
        ))}
      </ul>
      <button type="button" className={value.length ? 'add-entry mt-3' : 'ticket-picker mt-0!'} onClick={onAdd}><Plus/>{value.length ? 'Otro ejercicio' : 'Elegir el primer ejercicio'}</button>
    </div>
  )
}

function ExerciseFields({row, exercise, previous, focused, onChange, onRemove}) {
  const {equipment, sets} = row
  const timed = exercise.measure === TIME
  const other = allEquipment.filter(e => !exercise.equipment.includes(e.value))
  const changeSet = (set, values) => onChange({sets: sets.map(s => s === set ? {...s, ...values} : s)})
  return (
    <li className="rounded-3xl border border-line bg-wash p-3 sm:p-4">
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1"><p className="font-semibold break-words">{exercise.name}</p><p className="muted">{muscleLabel(exercise.muscle)}</p></div>
        {/* Nativo: los desplegables de la web se pintan en la página y quedarían detrás de la ventana. */}
        <select className="field mt-0! max-sm:order-1 max-sm:w-full sm:w-42" aria-label={'Cómo has hecho ' + exercise.name} value={equipment} onChange={e => onChange({equipment: e.target.value})}>
          <optgroup label="Lo habitual">{exercise.equipment.map(e => <option key={e} value={e}>{equipmentLabel(e)}</option>)}</optgroup>
          <optgroup label="Otras formas">{other.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}</optgroup>
        </select>
        <button type="button" className="icon-btn text-red-700" aria-label={'Quitar ' + exercise.name} title="Quitar" onClick={onRemove}><Trash2/></button>
      </div>
      {previous && <p className="muted mt-2">La última vez, el {formatDate(previous.date)}: <b className="font-semibold text-ink">{previous.sets.map(setText).join(' · ')}</b></p>}
      <div className="set-row muted mt-3" aria-hidden="true"><span/><span className="text-center">{weightLabel(equipment)}</span><span className="text-center">{timed ? 'Tiempo' : 'Repeticiones'}</span><span/></div>
      {sets.map((set, i) => (
        <div key={set.key} className="set-row mt-1.5">
          <span className="text-center font-semibold text-soft tabular-nums">{i + 1}</span>
          <NumberField hideLabel label={`${weightLabel(equipment)}, serie ${i + 1}`} min={0} max={1000} step={0.01} value={set.kilos} placeholder="–" autoFocus={focused && !i} onChange={kilos => changeSet(set, {kilos})}/>
          {timed
            ? <DurationField label={`Tiempo, serie ${i + 1}`} value={set.time} onChange={time => changeSet(set, {time})}/>
            : <NumberField hideLabel label={`Repeticiones, serie ${i + 1}`} min={1} max={1000} value={set.reps} placeholder="–" onChange={reps => changeSet(set, {reps})}/>}
          <button type="button" className="icon-btn text-faint" disabled={sets.length === 1} aria-label={`Quitar la serie ${i + 1}`} title="Quitar la serie" onClick={() => onChange({sets: sets.filter(s => s !== set)})}><X/></button>
        </div>
      ))}
      <button type="button" className="add-entry mt-3" onClick={() => onChange({sets: [...sets, copySet(sets.at(-1))]})}><Plus/>Serie</button>
    </li>
  )
}
