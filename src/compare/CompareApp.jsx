import React, {useEffect, useState} from 'react'
import {ArrowDownLeft, ArrowUpRight, CalendarCheck, CalendarDays, CalendarRange, Fuel, LayoutDashboard, PiggyBank} from 'lucide-react'
import {AccountFilter} from '../accounts/AccountFilter.jsx'
import {inAccount} from '../accounts/accounts.js'
import {api, isSignedOut} from '../api.js'
import {AreaChart} from '../components/AreaChart.jsx'
import {HeroCard} from '../components/HeroCard.jsx'
import {COMPARE} from '../components/AreaSwitch.jsx'
import {Layout} from '../components/Layout.jsx'
import {Select} from '../components/Select.jsx'
import {StatCard} from '../components/StatCard.jsx'
import {dateRange, signed, spent} from '../finance.js'
import {MONTH, YEAR} from '../grouping.js'
import {LatestMovements} from '../latest/LatestMovements.jsx'
import {useRefresh} from '../pwa/useRefresh.js'
import {BalanceTrend} from './BalanceTrend.jsx'
import {accumulatedBalance, hasData, merge, monthlyBalance, sameMonthsLastYear, savingRate, yearlyBalance} from './compare.js'
import {Delta} from './Delta.jsx'
import {FaceToFace} from './FaceToFace.jsx'
import {balanceColor, EXPENSE_COLOR, INCOME_COLOR, percent} from './format.js'
import {IncomeSplit} from './IncomeSplit.jsx'
import {MonthMap} from './MonthMap.jsx'
import {PeriodTable} from './PeriodTable.jsx'
import {VIOLET} from '../theme.js'

const pages = [{id: 0, label: 'Resumen', Icon: LayoutDashboard}, {id: 1, label: 'Mes a mes', Icon: CalendarDays}, {id: 2, label: 'Año a año', Icon: CalendarRange}]
const titles = ['Ingresos contra gastos', 'Mes a mes', 'Año a año']
const BY_MONTH = 1, BY_YEAR = 2
const currentYear = new Date().getFullYear()
const latest = periods => periods.findLast(hasData) ?? periods.at(-1)

/**
 * Compara los ingresos con los gastos, también los compartidos, que cuentan enteros.
 * Los gastos llegan ya cargados; los ingresos los pide al abrirse. Con una cuenta elegida, compara solo lo suyo.
 * `onMovement(movimiento)` abre uno en su sección y `onGroup({isIncome, category?, concept?, period})`, los de una categoría o un concepto.
 */
export function CompareApp({user, expenses, accounts, account, onAccount, onArea, onMovement, onGroup, onLogout, onSignedOut}) {
  const [incomes, setIncomes] = useState(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [year, setYear] = useState(currentYear)
  // Mes y año abiertos en detalle. Sin elegir, el último con datos.
  const [monthKey, setMonthKey] = useState(null)
  const [yearKey, setYearKey] = useState(null)

  async function load() {
    try {
      setIncomes(await api('incomes'))
      setError('')
    } catch (e) {
      if (isSignedOut(e)) return onSignedOut()
      setError('No se pudieron cargar los ingresos. Comprueba la conexión e inténtalo de nuevo.')
    }
  }
  useEffect(() => { load() }, [])
  useRefresh(load)

  function changePage(next) {
    setPage(next)
    window.scrollTo(0, 0)
  }

  function openMonth(key) {
    setMonthKey(key)
    if (year && !key.startsWith(String(year))) setYear(+key.slice(0, 4))
    if (page !== BY_MONTH) changePage(BY_MONTH)
  }

  const layout = {area: COMPARE, onArea, pages, page, onPage: changePage, user, onLogout}
  if (!incomes) return (
    <Layout {...layout}>{error ? <button className="btn" onClick={load}>{error} Reintentar</button> : <p className="muted">Cargando comparación…</p>}</Layout>
  )

  const all = monthlyBalance(inAccount(incomes, account), inAccount(expenses, account), String(currentYear))
  const years = yearlyBalance(all)
  const months = year ? all.filter(m => m.key.startsWith(String(year))) : all
  const period = merge(months, {key: String(year), label: year ? String(year) : 'Todos los años'})
  const lastYear = year ? sameMonthsLastYear(months, all) : null
  const yearGroups = [{options: [{value: '0', label: 'Todos los años'}]}, {options: years.map(y => ({value: y.key, label: y.label})).reverse()}]
  // La variación respecto al año anterior o, si no se puede comparar, la media de los meses con datos.
  const note = (key, format, lessIsBetter) => lastYear?.[key]
    ? <Delta now={period[key]} before={lastYear[key]} label={lastYear.label} lessIsBetter={lessIsBetter}/>
    : format(Math.round(period[key] / (months.filter(m => m[key]).length || 1))) + ' al mes'

  const month = months.find(m => m.key === monthKey) ?? latest(months)
  const previous = all[all.indexOf(month) - 1]
  const monthReferences = [...(previous ? [{...previous, label: previous.label.toLowerCase()}] : []), sameMonthsLastYear([month], all)]
  const yearOpen = years.find(y => y.key === yearKey) ?? latest(years)
  const yearReferences = [sameMonthsLastYear(all.filter(m => m.key.startsWith(yearOpen.key)), all)]

  const latestMovements = <LatestMovements accounts={accounts} account={account} version={expenses} onMovement={onMovement} onSignedOut={onSignedOut}/>

  return (
    <Layout {...layout}>
      <header><p className="muted mb-1 hidden sm:block">Comparador</p><h1>{titles[page]}</h1></header>
      <div className="flex gap-2 items-center flex-wrap">
        {page !== BY_YEAR && <Select label="Año" className="w-38" value={String(year)} groups={yearGroups} onChange={y => setYear(+y)}/>}
        <AccountFilter accounts={accounts} value={account} onChange={onAccount}/>
      </div>

      {page === 0 && <>
        <div className="summary">
          <HeroCard label="Balance" value={signed(period.balance)} note={year ? period.label : dateRange([...period.incomes, ...period.expenses]) || period.label} className="max-xl:col-span-2"/>
          <StatCard label="Ingresos" Icon={ArrowDownLeft} color={INCOME_COLOR} value={signed(period.income)} note={note('income', signed)}/>
          <StatCard label="Gastos" Icon={ArrowUpRight} color={EXPENSE_COLOR} value={spent(period.expense)} note={note('expense', spent, true)}/>
          <StatCard label="Ahorro" Icon={PiggyBank} color={balanceColor(period.balance)} value={percent(savingRate(period))} note="De lo que entra"/>
          <StatCard label="En positivo" Icon={CalendarCheck} color={VIOLET} value={`${months.filter(m => m.balance > 0).length} de ${period.months}`} note="Meses con datos"/>
        </div>
        {latestMovements}
        <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-5">
          <BalanceTrend title="Ingresos y gastos" periods={months} total={period} unit={MONTH} year={year} onSelect={openMonth}/>
          <div className="grid grid-cols-1 gap-5 content-start">
            <IncomeSplit period={period}/>
            <AreaChart title="Ahorro acumulado" format={signed} points={accumulatedBalance(months)} color={balanceColor(period.balance)}/>
          </div>
        </div>
      </>}

      {page === BY_MONTH && <>
        {latestMovements}
        <FaceToFace period={month} periods={all} references={monthReferences} onSelect={openMonth} {...{onMovement, onGroup}}/>
        <BalanceTrend title="Ingresos y gastos por mes" periods={months} total={period} unit={MONTH} year={year} selected={month.key} onSelect={openMonth}/>
        <PeriodTable title="Todos los meses" periods={months} total={period} selected={month.key} onSelect={openDetail(setMonthKey)}/>
      </>}

      {page === BY_YEAR && <>
        {latestMovements}
        <FaceToFace period={yearOpen} periods={years} references={yearReferences} onSelect={setYearKey} {...{onMovement, onGroup}}/>
        <MonthMap months={all} onSelect={openMonth}/>
        <BalanceTrend title="Ingresos y gastos por año" periods={years} total={merge(all, {label: 'Todos los años'})} unit={YEAR} year={0} selected={yearOpen.key} onSelect={setYearKey}/>
        <PeriodTable title="Todos los años" periods={years} total={merge(all, {})} selected={yearOpen.key} onSelect={openDetail(setYearKey)}/>
      </>}

      <p className="muted flex items-start gap-2"><Fuel className="shrink-0"/><span>La gasolina va aparte y no cuenta en el balance.</span></p>
    </Layout>
  )
}

/** Desde la tabla, además de elegir el periodo, sube hasta su detalle. */
const openDetail = select => key => {
  select(key)
  document.getElementById('cara-a-cara').scrollIntoView({behavior: 'smooth'})
}
