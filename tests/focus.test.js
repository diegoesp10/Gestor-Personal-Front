import test from 'node:test'
import assert from 'node:assert/strict'
import {expenseMovement, incomeMovement} from '../src/accounts/movements.js'
import {sectionOf as expenseSection} from '../src/categories.js'
import {cats, inSection} from '../src/finance.js'
import {inSection as incomeInSection, sectionOf as incomeSection} from '../src/income/income.js'
import {kinds} from '../src/income/kinds.js'
import {conceptQuery} from '../src/search/search.js'
import {markOf} from '../src/search/useFocus.js'

// Datos inventados.
const gym = 'Otros: Gimnasio', lessons = 'Otros: Clases'
const menus = [{area: 'Expense', category: gym}, {area: 'Expense', category: 'Agua'}, {area: 'Income', category: lessons}, {area: 'Income', category: 'Payroll'}]

test('cada gasto se abre en su sección, que siempre lo muestra', () => {
  assert.deepEqual(['Tarjeta', 'Alquiler', 'Comida', 'Ropa', 'Gasolina', gym].map(category => expenseSection({category})), [2, 3, 4, 5, 6, 5])
  assert.deepEqual([gym, 'Agua', 'Energía', lessons].map(category => expenseSection({category}, menus)), [gym, 'Agua', 3, 5])
  for (const category of [...cats, gym]) for (const own of [[], menus]) assert.ok(inSection({category}, expenseSection({category}, own)), category)
})
test('cada ingreso se abre en su sección, que siempre lo muestra', () => {
  assert.deepEqual(['Payroll', 'Unemployment', 'Football', 'Transfer', 'Other', lessons].map(kind => incomeSection({kind})), [1, 2, 3, 4, 5, 5])
  assert.deepEqual([lessons, 'Payroll', 'Severance', gym].map(kind => incomeSection({kind}, menus)), [lessons, 'Payroll', 1, 5])
  for (const kind of [...kinds.map(k => k.value), lessons]) for (const own of [[], menus]) assert.ok(incomeInSection({kind}, incomeSection({kind}, own)), kind)
})
test('un gasto y un ingreso como movimientos', () => {
  const row = {id: 7, date: '2026-01-02', cents: 100, accountId: 3}
  assert.deepEqual(expenseMovement({...row, category: 'Agua'}), {isIncome: false, id: 7, date: '2026-01-02', type: 'Agua', accountId: 3})
  assert.deepEqual(incomeMovement({...row, kind: 'Payroll'}), {isIncome: true, id: 7, date: '2026-01-02', type: 'Payroll', accountId: 3})
})
test('buscar un concepto no toma su almohadilla por un hashtag', () => {
  assert.deepEqual(['Nómina  enero', 'Plaza #4', '# suelta', ''].map(conceptQuery), ['Nómina enero', 'Plaza 4', 'suelta', ''])
})
test('solo se marca el movimiento guardado o abierto', () => {
  assert.deepEqual([markOf(1, null), markOf(1, {id: 2}), markOf(2, {id: 2}), markOf(2, {id: 2, opened: true})], ['', '', 'is-saved', 'is-opened'])
})
