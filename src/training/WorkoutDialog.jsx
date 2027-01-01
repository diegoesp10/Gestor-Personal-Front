import React, {useEffect, useState} from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {TypePicker} from '../components/TypePicker.jsx'
import {MAX_DATE, MIN_DATE} from '../search/search.js'
import {DurationField} from './DurationField.jsx'
import {clearDraft, keepDraft} from './draft.js'
import {emptyForm, workoutPayload} from './form.js'
import {FootballFields} from './FootballFields.jsx'
import {ExerciseDialog} from './gym/ExerciseDialog.jsx'
import {ExercisePicker} from './gym/ExercisePicker.jsx'
import {GymFields} from './gym/GymFields.jsx'
import {newExercise} from './gym/gym.js'
import {feelings, FOOTBALL, GYM, kinds, RUN} from './kinds.js'
import {GpxImport} from './run/GpxImport.jsx'
import {RunFields} from './run/RunFields.jsx'
import {defaultTitle} from './training.js'

const errors = {409: 'Esa carrera ya está guardada.', 404: 'Esa sesión ya no existe. Actualiza la página.'}

/**
 * Alta o edición de una sesión. `initial` es el formulario de partida, con `id` si ya está guardada.
 * `onChange(url, método, datos)` guarda y recarga. Con `drafted`, lo escrito se conserva en el navegador hasta guardarlo, aunque se cierre la ventana.
 */
export function WorkoutDialog({initial, drafted, workouts, exercises, onChange, onClose}) {
  const [form, setForm] = useState(initial)
  // La ventana de elegir ejercicio y, encima, la de crear uno o editarlo.
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState(null)
  const [added, setAdded] = useState(null)
  const {id, kind} = form
  const set = values => setForm(current => ({...current, ...values}))
  useEffect(() => { if (drafted && form !== initial) keepDraft(form) }, [form])

  function changeKind(next) {
    if (next !== kind) setForm({...emptyForm(next, form.date), time: form.time, notes: form.notes, feeling: form.feeling})
  }

  async function save() {
    await onChange('workouts' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', workoutPayload(form, exercises))
    if (drafted) clearDraft()
    onClose()
  }

  async function remove() {
    await onChange('workouts/' + id, 'DELETE')
    onClose()
  }

  function pick(exercise, query) {
    const row = newExercise(exercise, query)
    set({exercises: [...form.exercises, row]})
    setAdded(row.key)
    setPicking(false)
  }

  // El contenedor evita que la página separe las ventanas como si fueran secciones y las descoloque.
  return (
    <div>
      <FormDialog title={id ? 'Editar sesión' : 'Nueva sesión'} saveLabel={id ? 'Guardar' : 'Añadir'} steady {...{errors}}
        onSave={save} onDelete={id && remove} onClose={onClose}
        header={!id && <TypePicker label="Tipo de entrenamiento" className="mt-4 is-even" options={kinds} value={kind} onChange={changeKind}/>}
        confirm={<p className="muted">Se elimina «{form.title}» con todo lo que tiene apuntado.</p>}>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <label className="min-w-0">Fecha<input className="field" type="date" required min={MIN_DATE} max={MAX_DATE} value={form.date} onChange={e => set({date: e.target.value})}/></label>
          <label className="min-w-0">Hora <span className="muted font-normal">(opcional)</span><input className="field" type="time" value={form.time} onChange={e => set({time: e.target.value})}/></label>
        </div>
        {kind === GYM && <GymFields {...{workouts, exercises, added}} workoutId={id} value={form.exercises} onChange={rows => set({exercises: rows})} onAdd={() => setPicking(true)}/>}
        {kind === FOOTBALL && <FootballFields value={form.football} onChange={football => set({football})}/>}
        {!id && kind === RUN && <GpxImport onRead={set}/>}
        {kind === RUN && <RunFields value={form.run} duration={form.duration} onChange={run => set({run})}/>}
        <div className="mt-4">
          <span className="font-semibold">{kind === RUN ? 'Tiempo' : 'Duración'} {kind !== RUN && <span className="muted font-normal">(opcional)</span>}</span>
          <DurationField label={kind === RUN ? 'Tiempo' : 'Duración'} className="mt-2" value={form.duration} onChange={duration => set({duration})}/>
        </div>
        <fieldset className="mt-4">
          <legend className="font-semibold">Sensaciones <span className="muted font-normal">(opcional)</span></legend>
          <div className="grid grid-cols-5 gap-2 mt-2">
            {feelings.map(({value, label, Icon}) => (
              <label key={value} className="icon-option h-auto! py-2.5 gap-1 text-xs!">
                {/* Volver a pulsar la elegida la quita. */}
                <input type="radio" name="feeling" className="sr-only" checked={form.feeling === value} onChange={() => set({feeling: value})}
                  onClick={() => form.feeling === value && set({feeling: null})}/>
                <Icon/>{label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block mt-4">Nombre <span className="muted font-normal">(opcional)</span>
          <input className="field" maxLength={100} autoComplete="off" placeholder={kind === GYM ? 'Si lo dejas vacío, los músculos que has trabajado' : defaultTitle(form)}
            value={form.title} onChange={e => set({title: e.target.value})}/>
        </label>
        <label className="mt-4 grow flex flex-col"><span>Notas <span className="muted font-normal">(opcional)</span></span>
          <textarea className="field is-long grow" rows={2} maxLength={1000} value={form.notes} onChange={e => set({notes: e.target.value})}/>
        </label>
      </FormDialog>
      {picking && <ExercisePicker {...{workouts, exercises}} onPick={pick} onClose={() => setPicking(false)} onEdit={setEditing}/>}
      {editing && <ExerciseDialog exercise={editing} onChange={onChange} onClose={() => setEditing(null)}/>}
    </div>
  )
}
