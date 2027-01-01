import React, {useState} from 'react'
import {FormDialog} from '../../components/FormDialog.jsx'
import {formatDate} from '../../finance.js'
import {MAX_DATE, MIN_DATE} from '../../search/search.js'
import {NumberField} from '../NumberField.jsx'
import {numberOf, textOf} from '../units.js'
import {metrics} from './body.js'

const errors = {409: 'Ese día ya tiene medidas. Ábrelo en la lista para cambiarlas.', 404: 'Esas medidas ya no existen. Actualiza la página.'}

/** Peso y medidas de un día. Sin `measure.id` es el alta. */
export function BodyDialog({measure, onChange, onClose}) {
  const {id} = measure
  const [date, setDate] = useState(measure.date)
  const [values, setValues] = useState(() => Object.fromEntries(metrics.map(m => [m.value, textOf(measure[m.value])])))

  async function save() {
    if (metrics.every(m => numberOf(values[m.value]) === null)) throw new Error('Escribe el peso o alguna medida.')
    await onChange('body-measures' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', {date, ...Object.fromEntries(metrics.map(m => [m.value, numberOf(values[m.value])]))})
    onClose()
  }

  async function remove() {
    await onChange('body-measures/' + id, 'DELETE')
    onClose()
  }

  const field = ({value, label, unit, min, max, step}) => (
    <NumberField key={value} {...{label, unit, min, max, step}} value={values[value]} onChange={text => setValues({...values, [value]: text})}/>
  )
  const [weight, fat, muscle, ...sizes] = metrics
  return (
    <FormDialog title={id ? 'Editar medidas' : 'Peso y medidas'} saveLabel={id ? 'Guardar' : 'Añadir'} {...{errors}} onSave={save} onDelete={id && remove} onClose={onClose}
      confirm={<p className="muted">Se eliminan las medidas del {formatDate(measure.date)}.</p>}>
      <p className="muted mt-2">Rellena solo lo que tengas.</p>
      <div className="grid grid-cols-2 gap-3 mt-4">
        {field(weight)}
        <label className="min-w-0">Fecha<input className="field" type="date" required min={MIN_DATE} max={MAX_DATE} value={date} onChange={e => setDate(e.target.value)}/></label>
        {[fat, muscle, ...sizes].map(field)}
      </div>
    </FormDialog>
  )
}
