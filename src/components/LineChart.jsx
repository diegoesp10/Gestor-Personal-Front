import React, {useState} from 'react'
import {Grid} from './Grid.jsx'

/**
 * Evolución de un valor. `points` es [{key, label, value, at?}] en orden; con `at`, un número, los puntos se separan según la distancia entre ellos.
 * `scale(valores)` da el eje y `format(valor)` el texto. Con `area` se rellena hasta el cero, y con `inverted` lo más bajo queda arriba.
 * Se recorre con el puntero o con las flechas. `children` va entre el título y la gráfica.
 */
export function LineChart({title, points, color, empty, scale: scaleOf, format, formatTick = format, area = false, inverted = false, children}) {
  const [index, setIndex] = useState(null)
  const last = points.length - 1
  if (last < 0) return <section className="panel p-5 sm:p-6"><h2>{title}</h2>{children}<p className="muted mt-4">{empty}</p></section>

  const scale = scaleOf(points.map(p => p.value))
  const height = inverted ? {...scale, y: value => 100 - scale.y(value)} : scale
  const clamp = i => Math.max(0, Math.min(last, i))
  const spaced = points[last].at > points[0].at
  const x = i => !last ? 50 : spaced ? (points[i].at - points[0].at) / (points[last].at - points[0].at) * 100 : i / last * 100
  const y = value => 100 - height.y(value)
  const line = points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')
  const shown = Math.min(index ?? last, last)
  const focus = points[shown]

  function follow(event) {
    const {left, width} = event.currentTarget.getBoundingClientRect()
    const at = (event.clientX - left) / width * 100
    setIndex(points.reduce((best, _, i) => Math.abs(x(i) - at) < Math.abs(x(best) - at) ? i : best, 0))
  }

  function onKeyDown(event) {
    const move = {ArrowLeft: -1, ArrowRight: 1}[event.key]
    if (!move) return
    event.preventDefault()
    setIndex(clamp(shown + move))
  }

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2>{title}</h2><span className="chip whitespace-nowrap">Desde {points[0].label.toLowerCase()}</span></div>
      {children}
      <div className="muted min-h-8 mt-1">{focus.label} · <b className="font-semibold text-ink tabular-nums">{format(focus.value)}</b></div>
      <div className="relative h-44 ml-14 mr-2 mt-3 mb-9">
        <Grid scale={height} format={formatTick}/>
        <div role="slider" tabIndex={0} aria-label="Periodo" aria-valuemin={0} aria-valuemax={last} aria-valuenow={shown} aria-valuetext={`${focus.label}, ${format(focus.value)}`}
          className="absolute inset-0 touch-pan-y" onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => setIndex(null)} onBlur={() => setIndex(null)} onKeyDown={onKeyDown}>
          <svg className="size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {area && <polygon points={`${x(0)},${y(0)} ${line} ${x(last)},${y(0)}`} fill={color} opacity=".12"/>}
            <polyline points={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
          </svg>
          {index !== null && <i className="absolute inset-y-0 w-px bg-edge" style={{left: x(shown) + '%'}}/>}
          <i className="absolute size-3 -ml-1.5 -mt-1.5 rounded-full ring-2 ring-white" style={{left: x(shown) + '%', top: y(focus.value) + '%', background: color}}/>
        </div>
        <div className="absolute inset-x-0 -bottom-6 flex justify-between text-[11px] text-soft"><span>{points[0].label}</span>{last > 0 && <span>{points[last].label}</span>}</div>
      </div>
    </section>
  )
}
