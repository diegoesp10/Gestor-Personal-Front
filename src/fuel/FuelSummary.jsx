import React from 'react'
import {Coins, Fuel, PiggyBank, Receipt} from 'lucide-react'
import {StatCard} from '../components/StatCard.jsx'
import {money, spent} from '../finance.js'
import {fuelStats} from './fuel.js'
import {series} from './SavingsChart.jsx'
import {SKY, VIOLET} from '../theme.js'

const percent = n => (n * 100).toFixed(1).replace('.', ',') + ' %'
const [saved, earned] = series

/** Tarjetas de resumen de los repostajes, junto al total gastado. */
export function FuelSummary({rows}) {
  const stats = fuelStats(rows)
  const tiles = [
    {label: 'Ahorrado', Icon: PiggyBank, color: saved.color, value: money(stats.saved), note: `${percent(stats.discount)} de descuento`},
    {label: 'Saldo generado', Icon: Coins, color: earned.color, value: money(stats.earned), note: 'Para otros repostajes'},
    {label: 'Repostajes', Icon: Fuel, color: VIOLET, value: stats.count, note: 'Con Waylet'},
    {label: 'Media', Icon: Receipt, color: SKY, value: spent(stats.average), note: 'Por repostaje'},
  ]
  return tiles.map(tile => <StatCard key={tile.label} {...tile}/>)
}
