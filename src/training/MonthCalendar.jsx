import React, {useState} from 'react'
import {ChevronLeft, ChevronRight, Plus} from 'lucide-react'
import {today} from '../latest/latest.js'
import {kindOf, kinds} from './kinds.js'
import {monthName, monthWeeks, moveMonth} from './training.js'

const weekdays = [['L', 'lunes'], ['M', 'martes'], ['X', 'miércoles'], ['J', 'jueves'], ['V', 'viernes'], ['S', 'sábado'], ['D', 'domingo']]
const dayName = date => new Date(date).toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'})

/** Calendario con lo entrenado cada día, desde el mes `start`. Al pulsar uno se ven sus sesiones, que `onOpen` abre, y `onAdd(fecha)` añade otra. */
export function MonthCalendar({workouts, start, onOpen, onAdd}) {
  const now = today()
  const firstDay = month => now.startsWith(month) ? now : month + '-01'
  const [month, setMonth] = useState(start)
  const [selected, setSelected] = useState(() => firstDay(start))
  const byDay = Map.groupBy(workouts, w => w.date)
  const sessions = byDay.get(selected) ?? []

  function move(step) {
    const next = moveMonth(month, step)
    setMonth(next)
    setSelected(firstDay(next))
  }

  return (
    <section className="panel p-5 sm:p-6 flex flex-col">
      <div className="flex items-center gap-1">
        <h2 className="mr-auto">{monthName(month)}</h2>
        <button className="icon-btn" aria-label="Mes anterior" onClick={() => move(-1)}><ChevronLeft/></button>
        <button className="icon-btn" aria-label="Mes siguiente" onClick={() => move(1)}><ChevronRight/></button>
      </div>
      <table className="calendar w-full table-fixed mt-2">
        <thead><tr>{weekdays.map(([short, name]) => <th key={name} scope="col" abbr={name}>{short}</th>)}</tr></thead>
        <tbody>{monthWeeks(month).map((week, i) => (
          <tr key={i}>{week.map((date, day) => (
            <td key={day}>{date && <DayCell date={date} sessions={byDay.get(date) ?? []} isToday={date === now} selected={date === selected} onSelect={() => setSelected(date)}/>}</td>
          ))}</tr>
        ))}</tbody>
      </table>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2">{kinds.map(({value, label, color}) => (
        <li key={value} className="muted flex items-center gap-1.5 text-xs!"><i className="size-2 rounded-full" style={{background: color}}/>{label}</li>
      ))}</ul>
      <div className="mt-4 pt-4 border-t border-line">
        <div className="flex items-center gap-2"><p className="font-semibold first-letter:uppercase">{dayName(selected)}</p>
          <button className="icon-btn ml-auto bg-accent-tint text-accent-deep" aria-label="Añadir una sesión este día" title="Añadir una sesión este día" onClick={() => onAdd(selected)}><Plus/></button></div>
        {sessions.length ? <ul className="grid gap-1 mt-1">{sessions.map(workout => {
          const {Icon, color} = kindOf(workout)
          return (
            <li key={workout.id} className="flex items-center gap-2.5 open-row" onClick={() => onOpen(workout)}>
              <span className="select-icon" style={{'--tone': color}}><Icon/></span>
              <button className="font-medium text-left min-w-0 truncate" title="Editar la sesión">{workout.title}</button>
            </li>
          )
        })}</ul> : <p className="muted mt-1">{selected > now ? 'Todavía no ha llegado.' : 'Sin entrenar.'}</p>}
      </div>
    </section>
  )
}

function DayCell({date, sessions, isToday, selected, onSelect}) {
  const done = sessions.map(w => kindOf(w).label)
  return (
    <button className={'day-cell ' + (isToday ? 'is-today' : '')} aria-pressed={selected} aria-label={[dayName(date), ...done].join(', ')} onClick={onSelect}>
      {+date.slice(8)}
      <span className="day-dots">{sessions.slice(0, 3).map(w => <i key={w.id} style={{background: kindOf(w).color}}/>)}</span>
    </button>
  )
}
