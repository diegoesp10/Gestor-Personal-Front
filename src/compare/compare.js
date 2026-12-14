import {apart, total} from '../finance.js'
import {chartBars, groupRows, MONTH} from '../grouping.js'

const yearOf = key => key.slice(0, 4)
const yearBefore = key => yearOf(key) - 1 + key.slice(4)
const sum = (months, key) => months.reduce((n, m) => n + m[key], 0)

/** Si un periodo tiene algo apuntado, sea ingreso o gasto. */
export const hasData = period => period.income > 0 || period.expense > 0

/**
 * Ingresos y gastos de todos los meses, del primer año con datos a `lastYear` o al último con datos, con los huecos a cero.
 * El balance es siempre lo que entra menos lo que sale: sin gastos, queda todo el ingreso. La gasolina no cuenta, se lleva aparte.
 */
export function monthlyBalance(incomes, allExpenses, lastYear) {
  const expenses = allExpenses.filter(e => !apart(e))
  const years = [...incomes, ...expenses].map(r => yearOf(r.date))
  const first = years.reduce((a, b) => a < b ? a : b, lastYear)
  const last = years.reduce((a, b) => a > b ? a : b, lastYear)

  const [incomesBy, expensesBy] = [incomes, expenses].map(rows => new Map(groupRows(rows, MONTH).map(g => [g.key, g.rows])))
  return chartBars([{date: first + '-01'}, {date: last + '-12'}], MONTH, 0, 0).map(month => {
    const rows = {incomes: incomesBy.get(month.key) ?? [], expenses: expensesBy.get(month.key) ?? []}
    const income = total(rows.incomes), expense = total(rows.expenses)
    return {...month, ...rows, income, expense, months: hasData({income, expense}) ? 1 : 0, balance: income - expense}
  })
}

/** Junta varios meses en un solo periodo. `months` cuenta los que tienen datos. */
export function merge(months, names) {
  const sums = Object.fromEntries(['income', 'expense', 'months', 'balance'].map(key => [key, sum(months, key)]))
  return {...names, ...sums, incomes: months.flatMap(m => m.incomes), expenses: months.flatMap(m => m.expenses)}
}

export const yearlyBalance = months => [...Map.groupBy(months, m => yearOf(m.key))]
  .map(([year, months]) => merge(months, {key: year, label: year, short: year}))

/** Parte de los ingresos que queda: toda si no hay gastos. Sin ingresos no hay nada que ahorrar y es cero. */
export const savingRate = period => period.income ? period.balance / period.income : 0

/**
 * Ingresos y gastos de los mismos meses del año anterior. Cada importe es cero si entonces faltaba algún mes
 * de los que ahora tienen datos: así no se compara un año entero con uno a medias.
 */
export function sameMonthsLastYear(months, all) {
  const byKey = new Map(all.map(m => [m.key, m]))
  const amount = key => {
    const before = months.filter(m => m[key]).map(m => byKey.get(yearBefore(m.key)))
    return before.every(m => m?.[key]) ? sum(before, key) : 0
  }
  return {label: String(yearOf(months[0].key) - 1), income: amount('income'), expense: amount('expense')}
}

/** Variación de un importe respecto a otro anterior, en tanto por uno. Sin importe anterior no hay variación. */
export const change = (now, before) => before > 0 ? (now - before) / before : null

/** Lo que queda mes tras mes, acumulado. */
export function accumulatedBalance(months) {
  let sum = 0
  return months.map(({key, label, balance}) => ({key, label, cents: sum += balance}))
}
