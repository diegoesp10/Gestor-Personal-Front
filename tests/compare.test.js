import test from 'node:test'
import assert from 'node:assert/strict'
import {accumulatedBalance, change, hasData, monthlyBalance, sameMonthsLastYear, savingRate, yearlyBalance} from '../src/compare/compare.js'
import {axisScale} from '../src/components/scale.js'
import {detailCardTotals} from '../src/finance.js'

// Datos inventados: los reales no se guardan en el repositorio.
const income = (date, cents) => ({date, cents, title: 'Nómina', kind: 'Payroll'})
const expense = (date, category, cents, extra) => ({date, category, cents, shared: false, included: false, accountId: 1, cardId: 1, ...extra})
const incomes = ['2025-01', '2025-11', '2025-12', '2026-01', '2026-02'].map(m => income(m + '-01', 100000))
const expenses = detailCardTotals([
  expense('2025-11-01', 'Alquiler', 60000, {shared: true}),
  expense('2025-12-01', 'Tarjeta', 50000),
  expense('2025-12-09', 'Comida', 20000, {included: true}),
  expense('2025-12-10', 'Gasolina', 99900),
  expense('2026-02-01', 'Tarjeta', 130000),
  expense('2026-03-01', 'Tarjeta', 1000),
])
const all = monthlyBalance(incomes, expenses, '2027')
const at = key => all.find(m => m.key === key)

test('salen todos los meses, con cero donde no hay datos', () => {
  assert.equal(all.length, 36)
  assert.deepEqual([all[0].key, all.at(-1).key], ['2025-01', '2027-12'])
  assert.deepEqual([at('2027-05').income, at('2027-05').expense, at('2027-05').balance], [0, 0, 0])
  assert.deepEqual(monthlyBalance([], [], '2026').map(m => m.balance), Array(12).fill(0))
})
test('el balance es lo que entra menos lo que sale, aunque falte uno; la gasolina y lo repetido no cuentan', () => {
  assert.deepEqual(['2025-01', '2025-11', '2025-12', '2026-01', '2026-02', '2026-03'].map(k => [at(k).income, at(k).expense, at(k).balance]), [
    [100000, 0, 100000], [100000, 60000, 40000], [100000, 50000, 50000], [100000, 0, 100000], [100000, 130000, -30000], [0, 1000, -1000],
  ])
})
test('totales por año, ahorro y acumulado', () => {
  const years = yearlyBalance(all)
  assert.deepEqual(years.map(y => [y.key, y.months, y.income, y.expense, y.balance]), [['2025', 3, 300000, 110000, 190000], ['2026', 3, 200000, 131000, 69000], ['2027', 0, 0, 0, 0]])
  assert.deepEqual(years.map(savingRate), [190000 / 300000, 0.345, 0])
  // Sin gastos se ahorra todo; sin ingresos, nada.
  assert.deepEqual(['2025-01', '2026-03'].map(k => savingRate(at(k))), [1, 0])
  assert.deepEqual(years.map(hasData), [true, true, false])
  assert.equal(accumulatedBalance(all).at(-1).cents, 259000)
})
test('el año anterior solo se compara si tiene los mismos meses', () => {
  assert.deepEqual(sameMonthsLastYear([at('2026-01')], all), {label: '2025', income: 100000, expense: 0})
  assert.equal(sameMonthsLastYear([at('2026-01'), at('2026-02')], all).income, 0)
  assert.deepEqual([change(150, 100), change(150, 0)], [0.5, null])
})
test('el eje incluye el cero y deja sitio a los negativos', () => {
  assert.deepEqual(axisScale([30000]).ticks, [0, 7500, 15000, 22500, 30000])
  const {ticks, y} = axisScale([-30000, 100000])
  assert.ok(ticks[0] <= -30000 && ticks.at(-1) >= 100000 && ticks.includes(0))
  assert.deepEqual([y(ticks[0]), y(ticks.at(-1))], [0, 100])
})
