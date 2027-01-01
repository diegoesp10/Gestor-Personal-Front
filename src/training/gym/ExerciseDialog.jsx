import React, {useState} from 'react'
import {FormDialog} from '../../components/FormDialog.jsx'
import {TIME} from './gym.js'
import {equipment as allEquipment, muscles} from './muscles.js'

const REPS = 'Reps'
const measures = [{value: REPS, label: 'Repeticiones'}, {value: TIME, label: 'Tiempo'}]

/** Alta o edición de un ejercicio propio. Sin `exercise.id` es el alta. */
export function ExerciseDialog({exercise, onChange, onClose}) {
  const [name, setName] = useState(exercise.name ?? '')
  const [muscle, setMuscle] = useState(exercise.muscle ?? muscles[0].value)
  const [measure, setMeasure] = useState(exercise.measure ?? REPS)
  const [chosen, setChosen] = useState(exercise.equipment ?? [])
  const {id} = exercise
  const toggle = value => setChosen(chosen.includes(value) ? chosen.filter(v => v !== value) : [...chosen, value])

  async function save() {
    if (!chosen.length) throw new Error('Elige al menos una forma de hacerlo.')
    await request('exercises' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', {name: name.trim(), muscle, measure, equipment: chosen}, 'Ya hay un ejercicio con ese nombre.')
  }

  const remove = () => request('exercises/' + id, 'DELETE', undefined, 'Está en alguna sesión, así que no se puede eliminar.')

  // El mismo código de error significa una cosa al guardar y otra al eliminar.
  async function request(url, method, body, conflict) {
    try {
      await onChange(url, method, body)
    } catch (e) {
      throw e.status === 409 ? new Error(conflict) : e
    }
    onClose()
  }

  return (
    <FormDialog title={id ? 'Editar ejercicio' : 'Nuevo ejercicio'} saveLabel={id ? 'Guardar' : 'Crear'} onSave={save} onDelete={id && remove} onClose={onClose}
      confirm={<p className="muted">Se elimina «{exercise.name}» de tu lista.</p>}>
      <label className="block mt-4">Nombre
        <input className="field" required pattern=".*\S.*" maxLength={80} autoComplete="off" value={name} onChange={e => setName(e.target.value)}/>
      </label>
      <label className="block mt-4">Grupo muscular
        <select className="field" value={muscle} onChange={e => setMuscle(e.target.value)}>{muscles.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
      </label>
      <fieldset className="mt-4"><legend className="font-semibold">Qué se cuenta</legend>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {measures.map(({value, label}) => <label key={value} className="icon-option"><input type="radio" name="measure" className="sr-only" checked={measure === value} onChange={() => setMeasure(value)}/>{label}</label>)}
        </div>
      </fieldset>
      <fieldset className="mt-4"><legend className="font-semibold">Cómo se puede hacer</legend>
        <div className="flex flex-wrap gap-2 mt-2">
          {allEquipment.map(({value, label}) => <label key={value} className="icon-option h-9! px-3.5 text-[13px]!"><input type="checkbox" className="sr-only" checked={chosen.includes(value)} onChange={() => toggle(value)}/>{label}</label>)}
        </div>
      </fieldset>
    </FormDialog>
  )
}
