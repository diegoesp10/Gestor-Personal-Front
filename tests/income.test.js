import test from 'node:test'
import assert from 'node:assert/strict'
import {dateRange} from '../src/finance.js'
import {accumulated} from '../src/grouping.js'
import {incomeStats, inSection, sections} from '../src/income/income.js'
import {FOOTBALL, PAYROLL, SEVERANCE} from '../src/income/kinds.js'
import {sourceParts, sourcesOf} from '../src/sources.js'

// Datos inventados: los ingresos reales no se guardan en el repositorio.
const income = (date, cents, title = 'Nómina', kind = PAYROLL) => ({date, cents, title, kind})
const rows = [income('2026-04-01', 5000, 'Partido', FOOTBALL), income('2026-02-10', 20000, 'Finiquito', SEVERANCE), income('2026-02-01', 100000), income('2026-01-01', 90000)]

test('cifras de los ingresos por mes', () => {
  assert.deepEqual(incomeStats(rows), {total: 215000, months: 3, average: 71667, best: {label: 'Febrero 2026', cents: 120000}, last: rows[0]})
  assert.deepEqual(incomeStats([]), {total: 0, months: 0, average: 0, best: null, last: null})
})
test('el dinero se acumula, también en los meses sin ingresos', () => {
  assert.deepEqual(accumulated(rows).map(p => [p.key, p.cents]), [['2026-01', 90000], ['2026-02', 210000], ['2026-03', 210000], ['2026-04', 215000]])
  assert.deepEqual(accumulated([]), [])
})
test('ingresos por concepto y por sección', () => {
  assert.deepEqual(sourcesOf(rows).map(s => [s.name, s.cents, s.count]), [['Nómina', 190000, 2], ['Finiquito', 20000, 1], ['Partido', 5000, 1]])
  assert.deepEqual(sections.map((_, i) => rows.filter(r => inSection(r, i)).length), [4, 3, 0, 1, 0, 0])
})
test('conceptos del gráfico circular: tonos para el mismo tipo y el resto junto', () => {
  const many = Array.from({length: 10}, (_, i) => income('2026-01-01', 1000 - i, 'C' + i))
  const parts = sourceParts(many, () => '#000000')
  assert.equal(parts.length, 8)
  assert.equal(parts.reduce((n, p) => n + p.cents, 0), many.reduce((n, i) => n + i.cents, 0))
  assert.deepEqual([parts[0].color, parts[7].label, parts[7].count], ['#000000', 'Otros 3 conceptos', 3])
  assert.notEqual(parts[1].color, parts[0].color)
})
test('gastos por concepto: cuentan enteros y el total de tarjeta solo lo que queda sin detallar', () => {
  const expenses = [{title: 'Alquiler', cents: 1001, shared: true}, {title: 'Tarjeta', cents: 500, detailed: 500}, {title: 'Luz', cents: 300}, {title: 'Luz', cents: 100}]
  assert.deepEqual(sourcesOf(expenses).map(s => [s.name, s.cents, s.count]), [['Alquiler', 1001, 1], ['Luz', 400, 2]])
  assert.equal(sourceParts(expenses, () => '#000')[0].sample, expenses[0])
})
test('desde cuándo hay datos', () => {
  assert.equal(dateRange(rows), '01/01/2026 – 01/04/2026')
  assert.deepEqual([dateRange([]), dateRange([rows[0]])], ['', '01/04/2026'])
})
