import React, {useState} from 'react'
import {money} from '../finance.js'
import {Grid} from './Grid.jsx'
import {axisScale} from './scale.js'

/** Evolución de un importe acumulado. `points` es [{key, label, cents}]. Se recorre con el puntero o con las flechas. */
export function AreaChart({title, points, color, empty}) {
  const [index, setIndex] = useState(null)
  const last = points.length - 1
  if (last < 0) return <section className="panel p-5 sm:p-6"><h2>{title}</h2><p className="muted mt-4">{empty}</p></section>

  const scale = axisScale(points.map(p => p.cents))
  const clamp = i => Math.max(0, Math.min(last, i))
  const x = i => last ? i / last * 100 : 50
  const y = cents => 100 - scale.y(cents)
  const line = points.map((p, i) => `${x(i)},${y(p.cents)}`).join(' ')
  const shown = Math.min(index ?? last, last)
  const focus = points[shown]

  function follow(event) {
    const {left, width} = event.currentTarget.getBoundingClientRect()
    setIndex(clamp(Math.round((event.clientX - left) / width * last)))
  }

  function onKeyDown(event) {
    const move = {ArrowLeft: -1, ArrowRight: 1}[event.key]
    if (!move) return
    event.preventDefault()
    setIndex(clamp(shown + move))
  }

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2"><h2>{title}</h2><span className="chip">Desde {points[0].label.toLowerCase()}</span></div>
      <div className="muted min-h-8 mt-1">{focus.label} · <b className="font-semibold text-ink tabular-nums">{money(focus.cents)}</b></div>
      <div className="relative h-44 ml-14 mr-2 mt-3 mb-9">
        <Grid scale={scale}/>
        <div role="slider" tabIndex={0} aria-label="Periodo" aria-valuemin={0} aria-valuemax={last} aria-valuenow={shown} aria-valuetext={`${focus.label}, ${money(focus.cents)}`}
          className="absolute inset-0 touch-pan-y" onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => setIndex(null)} onBlur={() => setIndex(null)} onKeyDown={onKeyDown}>
          <svg className="size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={`${x(0)},${y(0)} ${line} ${x(last)},${y(0)}`} fill={color} opacity=".12"/>
            <polyline points={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
          </svg>
          {index !== null && <i className="absolute inset-y-0 w-px bg-edge" style={{left: x(shown) + '%'}}/>}
          <i className="absolute size-3 -ml-1.5 -mt-1.5 rounded-full ring-2 ring-white" style={{left: x(shown) + '%', top: y(focus.cents) + '%', background: color}}/>
        </div>
        <div className="absolute inset-x-0 -bottom-6 flex justify-between text-[11px] text-soft"><span>{points[0].label}</span>{last > 0 && <span>{points[last].label}</span>}</div>
      </div>
    </section>
  )
}
