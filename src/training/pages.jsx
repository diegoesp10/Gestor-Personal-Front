import React from 'react'
import {CalendarCheck, Clock, Dumbbell, Flame, Footprints, Gauge, Goal, Handshake, Layers, ListChecks, Mountain, Route, Shirt, Timer, Volleyball, Weight} from 'lucide-react'
import {HeroCard} from '../components/HeroCard.jsx'
import {LineChart} from '../components/LineChart.jsx'
import {RankList} from '../components/RankList.jsx'
import {rangeScale} from '../components/scale.js'
import {StatCard} from '../components/StatCard.jsx'
import {formatDate} from '../finance.js'
import {timeAgo, today} from '../latest/latest.js'
import {GOLD, ORANGE, PINK, SKY, TEAL, VIOLET} from '../theme.js'
import {latest, signed} from './body/body.js'
import {ExerciseProgress} from './gym/ExerciseProgress.jsx'
import {gymStats, setsByMuscle} from './gym/gym.js'
import {muscleLabel} from './gym/muscles.js'
import {FOOTBALL, GYM, kinds, RUN} from './kinds.js'
import {MonthCalendar} from './MonthCalendar.jsx'
import {COUNT, HOURS, KILOMETERS, PeriodChart} from './PeriodChart.jsx'
import {footballStats, ofKind, runStats, startMonth, thisWeek, totalSeconds, weekStreak} from './training.js'
import {clock, duration, kilos, km, pace, paceOf} from './units.js'
import {WorkoutList} from './WorkoutList.jsx'

const charts = 'grid xl:grid-cols-[1.55fr_1fr] gap-5'
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
const time = seconds => seconds ? duration(seconds) : '0 min'

/*
 * Páginas de los entrenamientos. Reciben `rows`, las sesiones del periodo elegido; `workouts`, todas; `exercises`, el catálogo;
 * `period`, el nombre del periodo; `chart`, lo que necesitan las gráficas, y `list`, las acciones de la lista.
 */

export function OverviewPage({rows, workouts, measures, exercises, period, chart, list, onPage, onDay, onAdd, onWeigh}) {
  const now = today(), week = thisWeek(workouts, now), streak = weekStreak(workouts, now)
  const weight = latest(measures, 'kilos'), start = startMonth(chart.year, chart.m, now)
  const run = runStats(rows), football = footballStats(rows), gym = gymStats(rows)
  return <>
    <div className="summary">
      <HeroCard label="Tiempo entrenado" Icon={Clock} value={time(totalSeconds(rows))} note={`${plural(rows.length, 'sesión', 'sesiones')} · ${period}`} className="max-xl:col-span-2"/>
      <StatCard label="Esta semana" Icon={Flame} color={GOLD} value={plural(week.length, 'sesión', 'sesiones')} note={streak > 1 ? streak + ' semanas seguidas' : time(totalSeconds(week))}/>
      <StatCard label="Gimnasio" Icon={Dumbbell} color={VIOLET} value={plural(gym.count, 'sesión', 'sesiones')} note={plural(gym.sets, 'serie', 'series')} onOpen={() => onPage(GYM)} openLabel="Ver gimnasio"/>
      <StatCard label="Fútbol" Icon={Volleyball} color={TEAL} value={plural(football.matches.count, 'partido', 'partidos')} note={plural(football.goals, 'gol', 'goles')} onOpen={() => onPage(FOOTBALL)} openLabel="Ver fútbol"/>
      <StatCard label="Correr" Icon={Footprints} color={ORANGE} value={km(run.meters)} note={plural(run.count, 'carrera', 'carreras')} onOpen={() => onPage(RUN)} openLabel="Ver carreras"/>
    </div>
    <div className={charts}>
      <div className="grid grid-cols-1 gap-5 content-start min-w-0">
        <PeriodChart title="Tiempo de entrenamiento" stacked series={kinds.map(k => ({...k, valueOf: w => w.kind === k.value ? w.seconds ?? 0 : 0}))} unit={HOURS} format={time}
          empty="Sin tiempo apuntado en este periodo." {...chart}/>
        <WorkoutList title="Últimas sesiones" workouts={rows} {...{exercises}} {...list} empty="Aún no hay nada en este periodo. Pulsa «Añadir» y apunta tu primer entrenamiento."/>
      </div>
      <div className="grid grid-cols-1 gap-5 content-start min-w-0">
        <MonthCalendar key={start} workouts={workouts} start={start} onOpen={onDay} onAdd={onAdd}/>
        <section className="panel p-5 sm:p-6 flex items-center gap-3">
          <span className="symbol" style={{'--tone': VIOLET}}><Weight/></span>
          <div className="min-w-0"><p className="muted">Peso</p><p className="text-lg font-semibold">{weight ? kilos(weight.value) : 'Sin apuntar'}</p>
            {weight && <p className="muted">{timeAgo(weight.date)}{weight.change !== null && ` · ${signed(weight.change, kilos)} desde ${formatDate(weight.since)}`}</p>}</div>
          <button className="add-entry ml-auto" onClick={onWeigh}>Apuntar</button>
        </section>
      </div>
    </div>
  </>
}

export function GymPage({rows, workouts, exercises, period, list}) {
  const stats = gymStats(rows), last = ofKind(workouts, GYM)[0]
  const split = setsByMuscle(rows, exercises).map(({muscle, sets}) => ({name: muscleLabel(muscle), cents: sets}))
  return <>
    <div className="summary">
      <HeroCard label="Peso levantado" Icon={Weight} value={kilos(Math.round(stats.volume))} note={`Kilos por repeticiones · ${period}`} className="max-xl:col-span-2"/>
      <StatCard label="Sesiones" Icon={CalendarCheck} color={VIOLET} value={stats.count} note={time(totalSeconds(ofKind(rows, GYM)))}/>
      <StatCard label="Series" Icon={Layers} color={TEAL} value={stats.sets} note={stats.count ? `${Math.round(stats.sets / stats.count)} por sesión` : 'Sin series'}/>
      <StatCard label="Ejercicios" Icon={ListChecks} color={GOLD} value={stats.exercises} note="Distintos"/>
      <StatCard label="Última" Icon={Timer} color={ORANGE} value={last ? timeAgo(last.date) : '–'} note={last?.title ?? 'Sin sesiones'}/>
    </div>
    <div className={charts}>
      <ExerciseProgress workouts={rows} exercises={exercises}/>
      <section className="panel p-5 sm:p-6"><h2>Series por músculo</h2>
        {split.length ? <RankList items={split} format={n => plural(n, 'serie', 'series')}/> : <p className="muted mt-4">Sin series en este periodo.</p>}</section>
    </div>
    <WorkoutList title="Sesiones de gimnasio" workouts={ofKind(rows, GYM)} {...{exercises}} {...list} empty="Sin gimnasio en este periodo."/>
  </>
}

export function FootballPage({rows, exercises, period, chart, list}) {
  const stats = footballStats(rows), {matches, practices} = stats, sessions = ofKind(rows, FOOTBALL)
  const perMatch = n => matches.count ? (n / matches.count).toLocaleString('es-ES', {maximumFractionDigits: 1}) + ' por partido' : 'Sin partidos'
  return <>
    <div className="summary">
      <HeroCard label="Tiempo jugado" Icon={Clock} value={time(stats.seconds)} note={period} className="max-xl:col-span-2"/>
      <StatCard label="Partidos" Icon={Volleyball} color={TEAL} value={matches.count} note={time(matches.seconds)}/>
      <StatCard label="Entrenos" Icon={Shirt} color={VIOLET} value={practices.count} note={time(practices.seconds)}/>
      <StatCard label="Goles" Icon={Goal} color={GOLD} value={stats.goals} note={perMatch(stats.goals)}/>
      <StatCard label="Asistencias" Icon={Handshake} color={PINK} value={stats.assists} note={perMatch(stats.assists)}/>
    </div>
    <div className={charts}>
      <PeriodChart title="Tiempo de fútbol" {...chart} rows={sessions} series={[{label: 'Fútbol', color: TEAL, valueOf: w => w.seconds ?? 0}]} unit={HOURS} format={time} empty="Sin tiempo apuntado en este periodo."/>
      <PeriodChart title="Goles y asistencias" {...chart} rows={sessions} series={[{label: 'Goles', color: TEAL, valueOf: w => w.football.goals}, {label: 'Asistencias', color: PINK, valueOf: w => w.football.assists}]}
        unit={COUNT} format={String} empty="Sin goles ni asistencias en este periodo."/>
    </div>
    <WorkoutList title="Partidos y entrenamientos" workouts={sessions} {...{exercises}} {...list} empty="Sin fútbol en este periodo."/>
  </>
}

export function RunPage({rows, exercises, period, chart, list}) {
  const stats = runStats(rows), runs = ofKind(rows, RUN)
  const paces = runs.map(w => ({key: w.id, label: formatDate(w.date), at: Date.parse(w.date + 'T' + (w.time ?? '00:00:00') + 'Z'), value: paceOf(w.seconds, w.run.meters)})).reverse()
  return <>
    <div className="summary">
      <HeroCard label="Distancia" Icon={Route} value={km(stats.meters)} note={period} className="max-xl:col-span-2"/>
      <StatCard label="Carreras" Icon={Footprints} color={ORANGE} value={stats.count} note={time(stats.seconds)}/>
      <StatCard label="Ritmo medio" Icon={Gauge} color={VIOLET} value={stats.pace ? pace(stats.pace) : '–'} note="En toda la distancia"/>
      <StatCard label="Más larga" Icon={Timer} color={TEAL} value={stats.longest ? km(stats.longest.run.meters) : '–'} note={stats.longest ? formatDate(stats.longest.date) : 'Sin carreras'}/>
      <StatCard label="Desnivel" Icon={Mountain} color={SKY} value={stats.elevation.toLocaleString('es-ES') + ' m'} note="Subida acumulada"/>
    </div>
    <div className={charts}>
      <PeriodChart title="Kilómetros" {...chart} rows={runs} series={[{label: 'Correr', color: ORANGE, valueOf: w => w.run.meters}]} unit={KILOMETERS} format={km} empty="Sin carreras en este periodo."/>
      <LineChart title="Ritmo" points={paces} color={ORANGE} inverted format={pace} formatTick={clock} scale={values => rangeScale(values, 10)} empty="Sin carreras en este periodo.">
        {paces.length > 1 && <p className="muted mt-1">Cuanto más arriba, más rápido.</p>}
      </LineChart>
    </div>
    <WorkoutList title="Carreras" workouts={runs} {...{exercises}} {...list} empty="Sin carreras en este periodo."/>
  </>
}
