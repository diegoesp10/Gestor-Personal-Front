import React, {useEffect, useState} from 'react'
import {CalendarDays, Dumbbell, Footprints, LayoutDashboard, PersonStanding, Plus, RefreshCw, Volleyball} from 'lucide-react'
import {api, isSignedOut} from '../api.js'
import {TRAINING} from '../components/AreaSwitch.jsx'
import {Layout} from '../components/Layout.jsx'
import {PageTitle} from '../components/PageTitle.jsx'
import {Select} from '../components/Select.jsx'
import {months} from '../finance.js'
import {periodLabel} from '../grouping.js'
import {today} from '../latest/latest.js'
import {useRefresh} from '../pwa/useRefresh.js'
import {BodyDialog} from './body/BodyDialog.jsx'
import {BodyPage} from './body/BodyPage.jsx'
import {clearDraft, savedDraft} from './draft.js'
import {emptyForm, repeatForm, workoutToForm} from './form.js'
import {FOOTBALL, GYM, kindOf, RUN} from './kinds.js'
import {FootballPage, GymPage, OverviewPage, RunPage} from './pages.jsx'
import {inPeriod} from './training.js'
import {WorkoutDialog} from './WorkoutDialog.jsx'

const SUMMARY = 'Summary'
const BODY = 'Body'
// Las páginas de un tipo de entrenamiento llevan su clave.
const pages = [
  {id: SUMMARY, label: 'Resumen', Icon: LayoutDashboard},
  {id: GYM, label: 'Gimnasio', Icon: Dumbbell},
  {id: FOOTBALL, label: 'Fútbol', Icon: Volleyball},
  {id: RUN, label: 'Correr', Icon: Footprints},
  {id: BODY, label: 'Cuerpo', Icon: PersonStanding},
]
const contents = {[SUMMARY]: OverviewPage, [GYM]: GymPage, [FOOTBALL]: FootballPage, [RUN]: RunPage}
// En móvil se reparten el ancho para caber en una línea con el botón.
const selectSize = 'max-sm:flex-1 min-w-0 sm:w-38'
const monthGroups = [{options: [{value: '0', label: 'Todo el año'}]}, {options: months.map((label, i) => ({value: String(i + 1), label}))}]

/** Espacio de entrenamientos: aparte de las finanzas, con sus propios datos y su menú. */
export function TrainingApp({user, onArea, onLogout, onSignedOut}) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState(SUMMARY)
  const [year, setYear] = useState(+today().slice(0, 4))
  const [m, setMonth] = useState(0)
  // Formulario abierto: {form, drafted} para una sesión o {measure} para el peso.
  const [dialog, setDialog] = useState(null)
  const [draft, setDraft] = useState(savedDraft)

  async function load() {
    try {
      const [workouts, exercises, measures] = await Promise.all([api('workouts'), api('exercises'), api('body-measures')])
      setData({workouts, exercises, measures})
      setError('')
    } catch (e) {
      if (isSignedOut(e)) return onSignedOut()
      setError('No se pudo actualizar. Comprueba la conexión e inténtalo de nuevo.')
    }
  }
  useEffect(() => { load() }, [])
  useRefresh(load)

  async function change(url, method, body) {
    try {
      const result = await api(url, method, body)
      await load()
      // Lo recién guardado no puede quedar escondido por el periodo elegido.
      if (body?.date) showDate(body.date)
      return result
    } catch (e) {
      if (isSignedOut(e)) onSignedOut()
      throw e
    }
  }

  function showDate(date) {
    if (year && +date.slice(0, 4) !== year) setYear(+date.slice(0, 4))
    if (m && +date.slice(5, 7) !== m) setMonth(0)
  }

  function changePage(next) {
    setPage(next)
    window.scrollTo(0, 0)
  }

  // Solo se guarda un borrador: si ya hay uno, otra sesión nueva no lo pisa.
  const openForm = form => setDialog({form, drafted: !form.id && (!draft || form === draft)})
  const weigh = () => setDialog({measure: {date: today()}})
  const add = date => page === BODY ? weigh() : openForm(emptyForm(page === SUMMARY ? GYM : page, date))
  function closeDialog() {
    setDialog(null)
    setDraft(savedDraft())
  }
  function discardDraft() {
    clearDraft()
    setDraft(null)
  }

  const layout = {area: TRAINING, onArea, pages, page, onPage: changePage, user, onLogout}
  if (!data) return <Layout {...layout}>{error ? <button className="btn" onClick={load}>{error} Reintentar</button> : <p className="muted">Cargando entrenamientos…</p>}</Layout>

  const {workouts, exercises, measures} = data
  const years = [...new Set([year || +today().slice(0, 4), +today().slice(0, 4), ...[...workouts, ...measures].map(r => +r.date.slice(0, 4))])].sort((a, b) => b - a)
  const yearGroups = [{options: [{value: '0', label: 'Todos los años'}]}, {options: years.map(y => ({value: String(y), label: String(y)}))}]
  const rows = inPeriod(workouts, year, m)
  const Content = contents[page]
  const common = {
    rows, workouts, measures, exercises, period: periodLabel(year, m),
    chart: {rows, year, m, onMonth: (y, month) => { setYear(y); setMonth(month) }},
    list: {onEdit: workout => openForm(workoutToForm(workout)), onRepeat: workout => openForm(repeatForm(workout))},
  }

  return (
    <Layout {...layout}>
      <header className="flex justify-between items-center gap-3">
        <PageTitle note="Mis entrenamientos" title={page === BODY ? 'Peso y medidas' : pages.find(p => p.id === page).label}/>
        <button className="primary" onClick={() => add()}><Plus/>Añadir<span className="hidden sm:inline">{page === BODY ? 'medidas' : 'sesión'}</span></button>
      </header>
      <div className="flex gap-2 items-center flex-wrap">
        <CalendarDays className="hidden sm:block text-soft"/>
        <Select label="Año" className={selectSize} value={String(year)} groups={yearGroups} onChange={y => { setYear(+y); if (!+y) setMonth(0) }}/>
        {year > 0 && <Select label="Mes" className={selectSize} value={String(m)} groups={monthGroups} onChange={n => setMonth(+n)}/>}
        <button className="btn" aria-label="Actualizar entrenamientos" title="Actualizar" onClick={load}><RefreshCw/></button>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {draft && !dialog && (
        <section className="panel p-4 sm:px-6 flex flex-wrap items-center gap-3 bg-accent-tint!">
          <p className="grow"><b className="font-semibold">Tienes una sesión a medias</b> <span className="muted">· {kindOf(draft).label}, sin guardar todavía</span></p>
          <button className="btn" onClick={discardDraft}>Descartar</button>
          <button className="primary" onClick={() => openForm(draft)}>Seguir</button>
        </section>
      )}
      {page === BODY ? <BodyPage measures={inPeriod(measures, year, m)} onEdit={measure => setDialog({measure})}/>
        : <Content {...common} onPage={changePage} onDay={workout => openForm(workoutToForm(workout))} onAdd={add} onWeigh={weigh}/>}
      {dialog?.form && <WorkoutDialog initial={dialog.form} drafted={dialog.drafted} {...{workouts, exercises}} onChange={change} onClose={closeDialog}/>}
      {dialog?.measure && <BodyDialog measure={dialog.measure} onChange={change} onClose={closeDialog}/>}
    </Layout>
  )
}
