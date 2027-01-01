import React from 'react'
import {metersOf} from '../form.js'
import {NumberField} from '../NumberField.jsx'
import {joinSeconds, pace, paceOf} from '../units.js'

/** Datos de una carrera. El ritmo se calcula con la distancia y el tiempo. */
export function RunFields({value, duration, onChange}) {
  const change = values => onChange({...value, ...values})
  const meters = metersOf(value.km), seconds = joinSeconds(duration)
  return <>
    <div className="grid grid-cols-2 gap-3 mt-4">
      <NumberField label="Distancia" unit="km" required min={0.01} max={500} step={0.001} value={value.km} onChange={km => change({km})}/>
      <div className="min-w-0"><span className="font-semibold">Ritmo</span>
        <output className="mt-2 h-[42px] flex items-center justify-end px-4 rounded-full bg-paper tabular-nums">{meters && seconds ? pace(paceOf(seconds, meters)) : '–'}</output>
      </div>
    </div>
    <div className="grid grid-cols-3 gap-3 mt-4">
      <NumberField label="Desnivel" unit="m" min={0} max={20000} value={value.elevation} onChange={elevation => change({elevation})}/>
      <NumberField label="Puls. media" min={30} max={250} value={value.averageHeartRate} onChange={averageHeartRate => change({averageHeartRate})}/>
      <NumberField label="Puls. máx." min={30} max={250} value={value.maxHeartRate} onChange={maxHeartRate => change({maxHeartRate})}/>
    </div>
  </>
}
