import React, {useState} from 'react'
import {Activity, Percent, PersonStanding, Ruler, Weight} from 'lucide-react'
import {HeroCard} from '../../components/HeroCard.jsx'
import {LineChart} from '../../components/LineChart.jsx'
import {rangeScale} from '../../components/scale.js'
import {Select} from '../../components/Select.jsx'
import {StatCard} from '../../components/StatCard.jsx'
import {formatDate} from '../../finance.js'
import {timeAgo} from '../../latest/latest.js'
import {GOLD} from '../../theme.js'
import {kilos} from '../units.js'
import {composition, latest, metrics, series, signed} from './body.js'

const metric = value => metrics.find(m => m.value === value)
const changeNote = ({change, since, date}, format) => change === null ? timeAgo(date) : `${signed(change, format)} desde ${formatDate(since)}`
const cards = [['fatPercent', Percent], ['muscleKilos', Activity], ['waistCm', Ruler]]

/** Peso y medidas: lo último, su evolución y el registro por días. `measures` son las del periodo elegido. */
export function BodyPage({measures, onEdit}) {
  const [chosen, setChosen] = useState('kilos')
  const weight = latest(measures, 'kilos')
  // El reparto solo vale si el peso y la grasa son del mismo día.
  const split = measures.map(composition).find(Boolean)
  const {label, color, format} = metric(chosen)
  return <>
    <div className="summary">
      <HeroCard label="Peso" Icon={Weight} value={weight ? kilos(weight.value) : '–'} note={weight ? changeNote(weight, kilos) : 'Sin apuntar en este periodo'} className="max-xl:col-span-2"/>
      {cards.map(([value, Icon]) => {
        const last = latest(measures, value), {label, color, format, change = format} = metric(value)
        return <StatCard key={value} {...{label, Icon, color}} value={last ? format(last.value) : '–'} note={last ? changeNote(last, change) : 'Sin datos'}/>
      })}
      <StatCard label="Sin la grasa" Icon={PersonStanding} color={GOLD} value={split ? kilos(split.lean) : '–'} note={split ? `Y ${kilos(split.fat)} de grasa` : 'Hace falta peso y grasa'}/>
    </div>
    <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">
      <LineChart title="Evolución" points={series(measures, chosen)} empty={`Sin datos de ${label.toLowerCase()} en este periodo.`} scale={rangeScale} {...{color, format}}>
        <div className="mt-3"><Select label="Medida" className="w-44" value={chosen} groups={[{options: metrics.map(({value, label}) => ({value, label}))}]} onChange={setChosen}/></div>
      </LineChart>
      <section className="panel overflow-hidden self-start">
        <div className="flex items-center gap-2 p-5 sm:px-6"><h2>Registro</h2><span className="chip">{measures.length}</span></div>
        {measures.length ? <ul className="session-scroll max-h-80 overflow-y-auto">{measures.map(measure => <MeasureRow key={measure.id} measure={measure} onEdit={() => onEdit(measure)}/>)}</ul>
          : <p className="muted px-5 sm:px-6 pb-6">Sin medidas en este periodo.</p>}
      </section>
    </div>
  </>
}

function MeasureRow({measure, onEdit}) {
  const filled = metrics.filter(m => measure[m.value] !== null)
  return (
    <li className="border-t border-line">
      <button className="session-row" title="Editar" onClick={onEdit}>
        <span className="min-w-0 grow"><span className="block font-semibold">{formatDate(measure.date)}</span>
          <span className="muted">{filled.filter(m => m.value !== 'kilos').map(m => `${m.label} ${m.format(measure[m.value])}`).join(' · ') || timeAgo(measure.date)}</span></span>
        {measure.kilos !== null && <b className="font-semibold tabular-nums whitespace-nowrap">{kilos(measure.kilos)}</b>}
      </button>
    </li>
  )
}
