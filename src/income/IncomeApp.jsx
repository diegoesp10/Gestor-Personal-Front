import React, {useEffect, useState} from 'react'
import {ArrowLeftRight, BriefcaseBusiness, CalendarCheck, CalendarDays, ChartNoAxesColumn, Coins, LayoutDashboard, LifeBuoy, Plus, RefreshCw, Tags, Trophy, Volleyball, WalletCards} from 'lucide-react'
import {AccountFilter} from '../accounts/AccountFilter.jsx'
import {ALL_ACCOUNTS, inAccount, incomeAccounts, usualAccount} from '../accounts/accounts.js'
import {incomeMovement} from '../accounts/movements.js'
import {api, isSignedOut} from '../api.js'
import {revealField} from '../components/LedgerTitle.jsx'
import {AreaChart} from '../components/AreaChart.jsx'
import {HeroCard} from '../components/HeroCard.jsx'
import {INCOMES} from '../components/AreaSwitch.jsx'
import {Layout} from '../components/Layout.jsx'
import {PageTitle} from '../components/PageTitle.jsx'
import {Select} from '../components/Select.jsx'
import {Sources} from '../components/Sources.jsx'
import {StatCard} from '../components/StatCard.jsx'
import {TypeTrend} from '../components/TypeTrend.jsx'
import {customValue, isTypeSection} from '../custom.js'
import {dateRange, signed} from '../finance.js'
import {accumulated, groupLabel, MONTH, YEAR} from '../grouping.js'
import {LatestMovements} from '../latest/LatestMovements.jsx'
import {useMenus} from '../menus/MenusContext.js'
import {INCOME_AREA} from '../menus/menus.js'
import {useCustomMenus} from '../menus/useCustomMenus.jsx'
import {incomeStats, inSection, monthLabel, sectionOf, sections} from './income.js'
import {NEW_INCOME_FIELD} from './IncomeEditor.jsx'
import {IncomeLedger} from './IncomeLedger.jsx'
import {kindOf, kindSeries, menuKinds, ownKinds, TRANSFER} from './kinds.js'
import {useIncomeTypes} from './useIncomeTypes.jsx'
import {useRefresh} from '../pwa/useRefresh.js'
import {VIOLET, TEAL, ORANGE, GOLD} from '../theme.js'

const icons = [LayoutDashboard, BriefcaseBusiness, LifeBuoy, Volleyball, ArrowLeftRight, Coins]
const pages = sections.map(({label}, i) => ({id: i, label, Icon: icons[i]}))
// Un menú propio no puede repetir una sección.
const takenNames = [...sections, kindOf({kind: TRANSFER})].map(s => s.label)
const unitGroups = [{options: [{value: MONTH, label: 'Por mes'}, {value: YEAR, label: 'Por año'}]}]
const today = () => new Date().toLocaleDateString('sv-SE')

/**
 * Área de ingresos: aparte de los gastos, con sus propios datos, filtros y menú. `account` es la cuenta elegida, común a todas las áreas.
 * `target` es lo que se ha pulsado en cualquiera de ellas para verlo aquí: un ingreso, {id, date, type, accountId}, o los de un concepto en un periodo, {concept, period}.
 * `onMovement(movimiento)` lleva a un movimiento en su sección.
 */
export function IncomeApp({user, accounts, account, target, onAccount, onArea, onMovement, onLogout, onSignedOut}) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [year, setYear] = useState(0)
  const [unit, setUnit] = useState(MONTH)
  // Mes o año pulsado en la gráfica: AAAA-MM o AAAA.
  const [selected, setSelected] = useState(null)
  const [focus, setFocus] = useState(null)
  const [adding, setAdding] = useState(false)
  const {menus, types, change} = useMenus()
  // En un monedero no entra dinero: si es el elegido, aquí se ven todas las cuentas.
  const open = incomeAccounts(accounts)
  const accountId = open.some(a => a.id === account) ? account : ALL_ACCOUNTS
  const custom = ownKinds(types)
  const ownMenus = useCustomMenus(INCOME_AREA, {menus, change, page, taken: takenNames, types: menuKinds, options: custom, onOpen: openMenu})

  const ownTypes = useIncomeTypes({incomes: data ?? [], onChange: changedType})

  async function load() {
    try {
      setData(await api('incomes'))
      setError('')
    } catch (e) {
      if (isSignedOut(e)) return onSignedOut()
      setError('No se pudo actualizar. Comprueba la conexión e inténtalo de nuevo.')
    }
  }
  useEffect(() => { load() }, [])
  useRefresh(load)
  useEffect(() => { if (target) openTarget(target) }, [target])

  async function save(id, body) {
    try {
      const created = await api('incomes' + (id ? '/' + id : ''), body ? id ? 'PUT' : 'POST' : 'DELETE', body)
      await load()
      if (!body) return
      // Quita solo los filtros que esconderían el ingreso recién guardado.
      if (!inSection(body, page)) setPage(0)
      showDate(body)
      setFocus({id: id ?? created.id})
    } catch (e) {
      if (isSignedOut(e)) onSignedOut()
      throw e
    }
  }

  function showDate({date, accountId: into}) {
    if (year && !date.startsWith(String(year))) setYear(0)
    if (selected && !date.startsWith(selected)) setSelected(null)
    if (accountId && into !== accountId) onAccount(ALL_ACCOUNTS)
  }

  function openTarget({period, ...movement}) {
    if (movement.id) {
      const own = sectionOf({kind: movement.type}, menus)
      if (page !== own) changePage(own)
      showDate(movement)
    } else {
      changePage(0)
      setYear(+period.slice(0, 4))
      setUnit(MONTH)
      setSelected(period.length > 4 ? period : null)
    }
    setFocus(target)
  }

  // Un concepto con un solo ingreso lleva a él; con varios, los busca en la tabla de esta página.
  const openConcept = ({sample, count, label}) => count === 1 ? onMovement(incomeMovement(sample)) : setFocus({concept: label, opened: true})

  // Al cambiar el nombre de un menú también cambia el tipo de sus ingresos.
  async function openMenu(next = 0) {
    await load()
    changePage(next)
  }

  // Al cambiar o eliminar un tipo también cambian sus ingresos y su menú.
  async function changedType(before, after) {
    await load()
    if (page === before.kind) changePage(after ? customValue(after.name) : 0)
  }

  function changePage(next) {
    setPage(next)
    setAdding(false)
    setFocus(null)
    setSelected(null)
    window.scrollTo(0, 0)
  }

  function changeYear(next) {
    setYear(+next)
    setSelected(null)
    // Con un solo año a la vista, agrupar por año no dice nada.
    if (+next) setUnit(MONTH)
  }

  function changeUnit(next) {
    setUnit(next)
    setSelected(null)
    if (next === YEAR) setYear(0)
  }

  const layout = {area: INCOMES, onArea, pages: [...pages, ...ownMenus.pages], page, onPage: changePage, onAdd: ownMenus.add, user, onLogout}
  if (!data) return (
    <Layout {...layout}>{error ? <button className="btn" onClick={load}>{error} Reintentar</button> : <p className="muted">Cargando ingresos…</p>}</Layout>
  )

  const accountFor = kind => accountId || usualAccount(accounts, data, kind)
  const initialKind = isTypeSection(page) ? page : sections[page].initial
  const section = inAccount(data, accountId).filter(i => inSection(i, page))
  const annual = section.filter(i => !year || i.date.startsWith(String(year)))
  const rows = selected ? annual.filter(i => i.date.startsWith(selected)) : annual
  const stats = incomeStats(rows)
  const years = [...new Set([...data.map(i => i.date.slice(0, 4)), ...(year ? [String(year)] : [])])].sort().reverse()
  const yearGroups = [{options: [{value: '0', label: 'Todos los años'}]}, {options: years.map(y => ({value: y, label: y}))}]
  const period = selected ? groupLabel(selected, unit) : year || dateRange(rows) || 'Todos los años'

  return (
    <Layout {...layout}>
      <header className="flex justify-between items-center gap-3">
        <PageTitle note="Mis ingresos" title={ownMenus.title ?? (page ? pages[page].label : 'Patrimonio generado')}
          onEdit={ownMenus.current && (() => ownMenus.edit(ownMenus.current))}/>
        <button className="primary" onClick={() => adding ? revealField(NEW_INCOME_FIELD) : setAdding(true)}><Plus/>Añadir<span className="hidden sm:inline">ingreso</span></button>
      </header>
      <div className="flex gap-2 items-center flex-wrap">
        <CalendarDays className="hidden sm:block text-soft"/>
        <Select label="Año" className="w-38" value={String(year)} groups={yearGroups} onChange={changeYear}/>
        <Select label="Agrupar" className="w-36" value={unit} groups={unitGroups} onChange={changeUnit}/>
        <AccountFilter accounts={open} value={accountId} onChange={onAccount}/>
        <button className="btn" onClick={ownTypes.manage}><Tags/>Tipos</button>
        <button className="btn" aria-label="Actualizar ingresos" title="Actualizar" onClick={load}><RefreshCw/></button>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="summary">
        <HeroCard label="Total ingresado" value={signed(stats.total)} note={period} className="max-xl:col-span-2"/>
        <StatCard label="Media" Icon={ChartNoAxesColumn} color={VIOLET} value={signed(stats.average)} note="Por mes con ingresos"/>
        <StatCard label="Mejor mes" Icon={Trophy} color={GOLD} value={signed(stats.best?.cents ?? 0)} note={stats.best?.label ?? 'Sin ingresos'}/>
        <StatCard label="Meses" Icon={CalendarCheck} color={TEAL} value={stats.months} note="Con ingresos"/>
        <StatCard label="Último" Icon={WalletCards} color={ORANGE} value={signed(stats.last?.cents ?? 0)} note={stats.last ? monthLabel(stats.last) : 'Sin ingresos'}
          onOpen={stats.last && (() => onMovement(incomeMovement(stats.last)))} openLabel="Ver el último ingreso"/>
      </div>
      <LatestMovements accounts={accounts} account={accountId} version={data} onMovement={onMovement} onSignedOut={onSignedOut}/>
      <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">
        <TypeTrend name="Ingresos" format={signed} rows={annual} series={kindSeries(annual, types)} {...{year, unit, selected}} onSelect={key => setSelected(key === selected ? null : key)}/>
        <AreaChart title="Acumulado" format={signed} points={accumulated(annual)} color={VIOLET} empty="Sin ingresos en este periodo."/>
      </div>
      <Sources title="De dónde viene" rows={rows} colorOf={income => kindOf(income, types).color} nouns={['ingreso', 'ingresos']} format={signed} onSelect={openConcept}/>
      <IncomeLedger key={page} section={page} period={selected ?? (year ? String(year) : '')} version={data} {...{accounts, accountId, accountFor, focus, custom, adding, onSignedOut}} onNewKind={ownTypes.create} onAdding={setAdding}
        draft={{date: today(), kind: initialKind, accountId: accountFor(initialKind)}} onSave={save}/>
      {ownMenus.dialog}
      {ownTypes.dialog}
    </Layout>
  )
}
