import React from 'react'
import {MapPin} from 'lucide-react'
import {RankList} from '../components/RankList.jsx'
import {spent} from '../finance.js'
import {stationTotals} from './fuel.js'

const visits = n => `${n} ${n === 1 ? 'repostaje' : 'repostajes'}`

/** Estaciones en las que más se ha gastado. `onSelect(nombre)` enseña sus repostajes. */
export function Stations({rows, onSelect}) {
  const items = stationTotals(rows).map(s => ({name: s.name, note: visits(s.count), cents: s.paid, onSelect: s.rest ? undefined : () => onSelect(s.name)}))
  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex justify-between items-center"><h2>Dónde repostas</h2><MapPin className="text-faint"/></div>
      {items.length ? <RankList items={items} format={spent}/> : <p className="muted mt-4">Sin repostajes de Waylet en este periodo.</p>}
    </section>
  )
}
