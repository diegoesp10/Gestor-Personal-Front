import React, {useState} from 'react'
import {Trophy} from 'lucide-react'
import {LineChart} from '../../components/LineChart.jsx'
import {rangeScale} from '../../components/scale.js'
import {Select} from '../../components/Select.jsx'
import {formatDate} from '../../finance.js'
import {VIOLET} from '../../theme.js'
import {exerciseProgress} from './gym.js'

/** Evolución de un ejercicio: su mejor serie de cada día. Se elige entre los que se han hecho. */
export function ExerciseProgress({workouts, exercises}) {
  const [chosen, setChosen] = useState('')
  const all = exerciseProgress(workouts, exercises)
  const progress = all.find(p => p.key === chosen) ?? all[0]
  if (!progress) return <section className="panel p-5 sm:p-6"><h2>Progreso</h2><p className="muted mt-4">Aquí verás cómo mejoras en cada ejercicio cuando apuntes alguna sesión.</p></section>

  const {metric, points, best, key} = progress
  return (
    <LineChart title="Progreso" points={points} color={VIOLET} format={metric.format} scale={values => rangeScale(values, metric.minStep)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
        <Select label="Ejercicio" className="w-full sm:w-auto sm:max-w-88" value={key} groups={[{options: all.map(p => ({value: p.key, label: p.label}))}]} onChange={setChosen}/>
        <p className="muted flex items-center gap-1.5"><Trophy className="shrink-0"/>{metric.label}: <b className="font-semibold text-ink">{metric.format(best.value)}</b> el {formatDate(best.key)}</p>
      </div>
    </LineChart>
  )
}
