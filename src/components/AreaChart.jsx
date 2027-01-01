import React from 'react'
import {euros} from './Grid.jsx'
import {LineChart} from './LineChart.jsx'
import {axisScale} from './scale.js'

/** Evolución de un importe acumulado. `points` es [{key, label, cents}] y `format`, cómo se escribe el importe: el eje va sin signo. */
export const AreaChart = ({points, ...props}) => (
  <LineChart {...props} area points={points.map(({cents, ...point}) => ({...point, value: cents}))} scale={axisScale} formatTick={euros}/>
)
