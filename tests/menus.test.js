import test from 'node:test'
import assert from 'node:assert/strict'
import {categoryOf, categorySeries, customOptions, menuTypes, restTabs} from '../src/categories.js'
import {filterCriteria, sectionCriteria} from '../src/filters.js'
import {cats, inSection} from '../src/finance.js'
import {inSection as incomeInSection, sectionCriteria as incomeCriteria, sections} from '../src/income/income.js'
import {kindOf, kinds, kindSeries, menuKinds} from '../src/income/kinds.js'
import {icons} from '../src/menus/menus.js'
import {matchTag, searchAll, searchParams, tagOf, terms} from '../src/search/search.js'

// Datos inventados.
const gym = 'Otros: Gimnasio'
const menus = [{id: 1, area: 'Expense', name: 'Gimnasio', icon: 'dumbbell', category: gym}, {id: 2, area: 'Income', name: 'Clases', icon: 'book', category: 'Otros: Clases'}]
const types = [{id: 1, name: 'Clases', icon: 'book', kind: 'Otros: Clases'}]
const allows = (only, exclude, value) => (!only?.length || only.includes(value)) && !exclude?.includes(value)

test('un menú propio muestra solo su categoría, también sin gastos', () => {
  assert.deepEqual(customOptions([{category: 'Otros: Peajes'}, {category: gym}], menus).map(o => o.label), ['Gimnasio', 'Peajes'])
  assert.deepEqual(customOptions([], menus).map(o => o.value), [gym])
  assert.notEqual(categoryOf({category: gym}, menus).Icon, categoryOf({category: gym}).Icon)
  assert.deepEqual([gym, 'Otros', 'Comida'].map(category => inSection({category}, gym)), [true, false, false])
})
test('el menú de un tipo de serie enseña sus gastos y no crea una categoría propia', () => {
  const clothes = {id: 3, area: 'Expense', name: 'Ropa', icon: 'star', category: 'Ropa'}
  assert.deepEqual(['Ropa', 'Otros: Ropa', 'Ocio'].map(category => inSection({category}, clothes.category)), [true, false, false])
  assert.deepEqual(customOptions([], [...menus, clothes]).map(o => o.value), [gym])
  assert.equal(categoryOf({category: 'Ropa'}, [clothes]).label, 'Ropa')
})
test('solo pueden tener menú los tipos sin sección, y su icono existe', () => {
  assert.deepEqual(menuTypes.map(t => t.value), ['Alquiler', 'Energía', 'Agua', 'Internet', 'Ropa', 'Ocio', 'Transporte', 'Salud', 'Otros'])
  assert.deepEqual(menuKinds.map(t => t.label), ['Nómina', 'Finiquito'])
  for (const {icon} of [...menuTypes, ...menuKinds]) assert.ok(icons[icon], icon)
})
test('las pestañas de Resto de gastos reparten toda la sección', () => {
  const [all, ...tabs] = restTabs(customOptions([], menus))
  assert.equal(all.value, '')
  assert.deepEqual(tabs.map(t => t.label), ['Ropa', 'Ocio', 'Transporte', 'Salud', 'Otros', 'Gimnasio'])
  for (const category of [...cats, gym]) assert.equal(tabs.some(t => inSection({category}, t.value)), inSection({category}, 5), category)
})
test('la tabla pide al servidor las mismas secciones que usan las gráficas', () => {
  for (const section of [0, 1, 2, 3, 4, 5, 6, gym, 'Ropa'])
    for (const category of [...cats, gym, 'Otros: Peajes']) {
      const {categories, exclude} = sectionCriteria(section)
      assert.equal(allows(categories, exclude, category), inSection({category}, section), `${section} ${category}`)
    }
  for (const section of [...sections.keys(), 'Otros: Clases', 'Payroll'])
    for (const kind of [...kinds.map(k => k.value), 'Otros: Clases', 'Otros: Venta']) {
      const {kinds: only, exclude} = incomeCriteria(section)
      assert.equal(allows(only, exclude, kind), incomeInSection({kind}, section), `${section} ${kind}`)
    }
})
test('lo elegido en los filtros como parámetros', () => {
  assert.deepEqual([{}, {category: ['Agua', gym]}, {category: [], share: ['mios'], method: ['pago:c7']}, {method: ['pago:a3'], detail: ['tickets']}].map(filterCriteria),
    [{category: []}, {category: ['Agua', gym]}, {category: [], cardId: 7, shared: false}, {category: [], accountId: 3, withCard: false, receipts: true}])
  assert.equal(String(searchParams({q: '', year: 0, month: 3, shared: false, exclude: ['A', 'B'], kinds: []})), 'month=3&shared=false&exclude=A&exclude=B')
})
test('los tipos de ingreso propios se reúnen en Otros en la gráfica', () => {
  const rows = [{kind: 'Payroll', cents: 1}, {kind: 'Otros: Clases', cents: 1}]
  assert.equal(kindOf(rows[1], types).label, 'Clases')
  assert.deepEqual(kindSeries(rows, types).map(s => s.label), ['Nómina', 'Clases'])
  assert.deepEqual(kindSeries([...rows, {kind: 'Other', cents: 1}], types).map(s => s.label), ['Nómina', 'Otros'])
})
test('hashtags', () => {
  assert.equal(tagOf({label: 'Material escolar'}), '#material-escolar')
  assert.deepEqual(matchTag('#nomi', kinds).map(k => k.value), ['Payroll'])
  assert.deepEqual(terms('  luz  #agua # '), ['luz', '#agua'])
})
test('la exportación recorre todas las páginas', async () => {
  const urls = []
  const rows = await searchAll(async url => { urls.push(url); return {items: [urls.length], pages: 3} }, 'x', {q: 'a b'})
  assert.deepEqual(rows, [1, 2, 3])
  assert.equal(urls[2], 'x?q=a+b&pageSize=200&page=2')
})
test('la gráfica de gastos separa por categoría y no enseña un total de tarjeta ya detallado', () => {
  const rows = [{category: 'Tarjeta', cents: 500, detailed: 500}, {category: 'Comida', cents: 500}, {category: 'Otros: Viajes', cents: 100}]
  assert.deepEqual(categorySeries(rows).map(s => s.label), ['Comida', 'Viajes'])
  assert.deepEqual(categorySeries([...rows, {category: 'Otros', cents: 1}]).map(s => s.label), ['Comida', 'Otros'])
})
