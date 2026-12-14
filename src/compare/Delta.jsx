import React from 'react'
import {TrendingDown, TrendingUp} from 'lucide-react'
import {change} from './compare.js'
import {percent} from './format.js'

/** Variación frente a otro periodo. En verde si es buena: más ingresos o, con `lessIsBetter`, menos gastos. */
export function Delta({now, before, label, lessIsBetter = false}) {
  const variation = change(now, before)
  if (variation === null) return null
  // Menos de una décima no se vería en el porcentaje.
  if (Math.abs(variation) < .0005) return <span className="text-xs text-soft whitespace-nowrap">Igual que {label}</span>
  const up = variation > 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className="inline-flex items-center gap-1 text-xs text-soft whitespace-nowrap">
      <span className={'inline-flex items-center gap-1 font-semibold ' + (up !== lessIsBetter ? 'text-emerald-700' : 'text-red-700')}>
        <Icon className="size-3.5!"/>{up ? '+' : ''}{percent(variation)}
      </span>
      vs {label}
    </span>
  )
}
