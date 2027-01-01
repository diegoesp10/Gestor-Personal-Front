import test from 'node:test'
import assert from 'node:assert/strict'
import {movementFields} from '../src/accounts/movementFilters.js'
import {filterFields, matchesFilters} from '../src/filters.js'
import {filterFields as incomeFields} from '../src/income/income.js'
import {kindNamed, kindOf, kinds, ownKinds} from '../src/income/kinds.js'
import {AMOUNT_BANDS, amountCriteria, amountError, amountsLabel, datesLabel, NO_AMOUNTS, NO_PICKS, pickedOptions, sameAmounts, togglePick} from '../src/search/filters.js'
import {searchParams} from '../src/search/search.js'

// Datos inventados.
const types = [{id: 1, name: 'Música', icon: 'music', kind: 'Otros: Música'}]
const plain = text => text.replace(/\s/g, ' ')
const keys = fields => fields.map(f => f.key)

test('los importes van a la API en céntimos y los campos vacíos no filtran', () => {
  assert.equal(String(searchParams(amountCriteria({min: '20', max: '49.9'}))), 'minCents=2000&maxCents=4990')
  assert.equal(String(searchParams(amountCriteria({min: '', max: '5'}))), 'maxCents=500')
  assert.equal(String(searchParams(amountCriteria(NO_AMOUNTS))), '')
})
test('los importes al revés o demasiado altos no se buscan', () => {
  for (const good of [NO_AMOUNTS, {min: '20', max: '20'}, {min: '50', max: ''}, {min: '', max: '1'}, ...AMOUNT_BANDS]) assert.equal(amountError(good), '')
  assert.match(amountError({min: '50', max: '20'}), /mayor/)
  assert.match(amountError({min: '', max: '99999999999'}), /alto/)
})
test('una franja se reconoce aunque se escriba a mano', () => {
  assert.ok(sameAmounts({min: '20', max: '50'}, {min: '20.00', max: '50'}))
  assert.ok(!sameAmounts({min: '20', max: '50'}, {min: '20', max: ''}))
  assert.ok(!sameAmounts(NO_AMOUNTS, AMOUNT_BANDS[0]))
})
test('etiquetas de lo que se filtra', () => {
  assert.deepEqual([{min: '', max: '20'}, {min: '20', max: '50'}, {min: '1500.5', max: ''}].map(amountsLabel).map(plain), ['Hasta 20 €', '20 – 50 €', 'Desde 1500,50 €'])
  assert.deepEqual([{from: '2026-01-02', to: ''}, {from: '', to: '2026-01-03'}, {from: '2026-01-02', to: '2026-01-03'}, {from: '2026-01-02', to: '2026-01-02'}].map(datesLabel),
    ['Desde 02/01/2026', 'Hasta 03/01/2026', '02/01/2026 – 03/01/2026', '02/01/2026'])
})
test('elegir y quitar opciones', () => {
  const many = {key: 'category'}, one = {key: 'method', single: true}
  const picked = togglePick(togglePick(NO_PICKS, many, 'Agua'), many, 'Ocio')
  assert.deepEqual(picked, {category: ['Agua', 'Ocio']})
  assert.deepEqual(togglePick(picked, many, 'Agua'), {category: ['Ocio']})
  assert.deepEqual(togglePick(togglePick(picked, one, 'pago:c1'), one, 'pago:c2'), {category: ['Agua', 'Ocio'], method: ['pago:c2']})
  assert.deepEqual(togglePick({method: ['pago:c2']}, one, 'pago:c2'), {method: []})
})
test('un gasto cumple los filtros con alguna opción de cada campo', () => {
  const expense = {category: 'Agua', shared: true, accountId: 1, cardId: 2}
  for (const picked of [NO_PICKS, {category: []}, {category: ['Agua', 'Ocio']}, {category: ['Agua'], method: ['pago:c2'], share: ['compartidos']}]) assert.ok(matchesFilters(expense, picked))
  for (const picked of [{category: ['Ocio']}, {category: ['Agua'], share: ['mios']}, {method: ['pago:a1']}]) assert.ok(!matchesFilters(expense, picked))
})
test('cada sección solo ofrece las categorías que tiene', () => {
  const custom = [{value: 'Otros: Peajes', label: 'Peajes'}], methods = [{value: 'pago:c1'}, {value: 'pago:a1'}]
  const categories = section => filterFields({section, methods, custom}).find(f => f.key === 'category')?.options.map(o => o.label)
  assert.deepEqual(categories(3), ['Alquiler', 'Energía', 'Agua', 'Internet'])
  assert.ok(categories(1).includes('Peajes') && categories(1).includes('Total de tarjeta') && !categories(1).includes('Gasolina'))
  for (const section of [4, 6, 'Otros: Peajes']) assert.equal(categories(section), undefined)
  assert.deepEqual(keys(filterFields({section: 4, methods: methods.slice(1), custom})), ['share', 'detail'])
  assert.deepEqual(incomeFields(1, ownKinds(types))[0].options.map(o => o.label), ['Nómina', 'Finiquito'])
  assert.deepEqual(incomeFields(5, ownKinds(types))[0].options.map(o => o.label), ['Otros', 'Música'])
  assert.deepEqual(incomeFields(3, ownKinds(types)), [])
})
test('los filtros de una cuenta dependen de lo que puede tener y del tipo elegido', () => {
  const lists = {categories: [{value: 'Agua'}, {value: 'Ocio'}], incomeKinds: kinds}
  const bank = {kind: 'Bank', cards: [{kind: 'Credit'}]}, wallet = {kind: 'Wallet', cards: []}
  const fields = (account, picked) => movementFields({account, picked, ...lists})
  assert.deepEqual(fields(bank, NO_PICKS)[0].options.map(o => o.value), ['Expense', 'Income', 'Transfer', 'Charge'])
  assert.deepEqual(fields({...bank, cards: []}, NO_PICKS)[0].options.map(o => o.value), ['Expense', 'Income', 'Transfer'])
  assert.deepEqual([NO_PICKS, {type: ['Income']}, {type: ['Expense', 'Transfer']}, {type: ['Transfer']}].map(picked => keys(fields(bank, picked))),
    [['type', 'category', 'kind'], ['type', 'kind'], ['type', 'category'], ['type']])
  assert.deepEqual(keys(fields(wallet, NO_PICKS)), ['category'])
  // Lo elegido en un campo que no se ve no cuenta.
  assert.deepEqual(pickedOptions(fields(bank, {type: ['Income']}), {type: ['Income'], category: ['Agua'], kind: ['Payroll']}).map(({option}) => option.value), ['Income', 'Payroll'])
})
test('un tipo de ingreso no se puede repetir, tampoco con otras mayúsculas o sin tildes', () => {
  for (const name of ['nomina', ' NÓMINA ', 'Otros', 'futbol']) assert.ok(kindNamed(name, types), name)
  for (const name of ['musica', '  MÚSICA ']) assert.equal(kindNamed(name, types)?.value, 'Otros: Música', name)
  for (const name of ['', 'Músicas', 'Clases']) assert.equal(kindNamed(name, types), undefined, name)
  assert.equal(kindNamed('ano', [{name: 'Año', icon: 'gift', kind: 'Otros: Año'}]), undefined)
})
test('un tipo propio lleva su nombre y su icono; uno que ya no existe, el de Otros', () => {
  assert.equal(kindOf({kind: 'Otros: Música'}, types).label, 'Música')
  assert.notEqual(kindOf({kind: 'Otros: Música'}, types).Icon, kindOf({kind: 'Otros: Música'}).Icon)
  assert.equal(kindOf({kind: 'Otros: Borrado'}, types).label, 'Borrado')
  assert.equal(kindOf({kind: 'Payroll'}, types).label, 'Nómina')
})
