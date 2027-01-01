import test from 'node:test'
import assert from 'node:assert/strict'
import {latestOf, timeAgo} from '../src/latest/latest.js'

test('separa los últimos ingresos de los últimos gastos sin cambiar el orden', () => {
  const ids = latestOf([{id: 9, isIncome: false}, {id: 5, isIncome: true}, {id: 8, isIncome: false}])
  assert.deepEqual([ids.income.map(m => m.id), ids.expense.map(m => m.id)], [[5], [9, 8]])
  assert.deepEqual(latestOf([]), {income: [], expense: []})
})

test('dice cuánto hace de una fecha', () => {
  const ago = date => timeAgo(date, '2026-12-20')
  assert.deepEqual(['2026-12-20', '2026-12-19', '2026-12-14', '2026-11-01', '2026-09-01', '2024-12-01'].map(ago),
    ['hoy', 'ayer', 'hace 6 días', 'hace 49 días', 'hace 3 meses', 'hace 2 años'])
})
