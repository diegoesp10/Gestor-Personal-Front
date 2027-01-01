import React, {useEffect, useId, useRef, useState} from 'react'
import {Pencil, Plus, Search, X} from 'lucide-react'
import {pickerGroups} from './gym.js'
import {equipmentLabel, muscles} from './muscles.js'

/** Ventana para elegir un ejercicio del catálogo o de los propios: `onPick(ejercicio, búsqueda)`. `onEdit` abre uno propio para cambiarlo o, sin `id`, para crearlo. */
export function ExercisePicker({exercises, workouts, onPick, onEdit, onClose}) {
  const dialog = useRef(null)
  const heading = useId()
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState('')
  useEffect(() => {
    dialog.current.showModal()
    // En el móvil, el teclado taparía la lista antes de verla.
    if (matchMedia('(pointer: fine)').matches) dialog.current.querySelector('input').focus()
  }, [])
  const groups = pickerGroups(exercises, workouts, {query, muscle})
  const create = () => onEdit({name: query.trim(), ...(muscle && {muscle})})

  return (
    <dialog ref={dialog} aria-labelledby={heading} className="ticket-dialog is-wide exercise-picker" onClose={onClose}>
      <div className="flex items-center justify-between gap-4">
        <h2 id={heading}>Elegir ejercicio</h2>
        <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Cerrar"><X/></button>
      </div>
      <div className="relative mt-3">
        <Search className="absolute left-4 inset-y-0 my-auto text-faint pointer-events-none"/>
        <input className="field w-full pl-11!" type="search" aria-label="Buscar ejercicio" placeholder="Busca por nombre, músculo o material" value={query} onChange={e => setQuery(e.target.value)}/>
      </div>
      <div role="group" aria-label="Grupo muscular" className="muscle-filter">
        {[{value: '', label: 'Todos'}, ...muscles].map(({value, label}) => (
          <button key={value} type="button" aria-pressed={muscle === value} onClick={() => setMuscle(value)}>{label}</button>
        ))}
      </div>
      <div className="exercise-list">
        {groups.map(({label, items}) => (
          <section key={label}>
            <h3 className="select-label">{label}</h3>
            <ul>{items.map(exercise => (
              <li key={exercise.id} className="flex items-center gap-1">
                <button type="button" className="exercise-option" onClick={() => onPick(exercise, query)}>
                  <span className="font-medium">{exercise.name}</span>
                  <span className="muted">{exercise.equipment.map(equipmentLabel).join(', ')}</span>
                </button>
                {exercise.own && <button type="button" className="icon-btn text-faint" aria-label={'Editar ' + exercise.name} title="Editar" onClick={() => onEdit(exercise)}><Pencil/></button>}
              </li>
            ))}</ul>
          </section>
        ))}
        {!groups.length && <p className="muted py-6 text-center">No hay ningún ejercicio así en la lista.</p>}
      </div>
      <button type="button" className="add-entry mt-3 self-start max-w-full" onClick={create}><Plus/><span className="truncate">{!groups.length && query.trim() ? `Crear «${query.trim()}»` : 'Crear uno que no está'}</span></button>
    </dialog>
  )
}
