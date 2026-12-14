import test from 'node:test'
import assert from 'node:assert/strict'
import {categoryOf, categorySeries, customOptions} from '../src/categories.js'
import {filterCriteria, sectionCriteria} from '../src/filters.js'
import {cats, inSection} from '../src/finance.js'
import {inSection as incomeInSection, sectionCriteria as incomeCriteria, sections} from '../src/income/income.js'
import {kindOf, kinds, kindSeries} from '../src/income/kinds.js'
import {matchTag, searchAll, searchParams, tagOf, terms} from '../src/search/search.js'

// Datos inventados.
const gym = 'Otros: Gimnasio'
const menus = [{id: 1, area: 'Expense', name: 'Gimnasio', icon: 'dumbbell'}, {id: 2, area: 'Income', name: 'Clases', icon: 'book'}]
const allows = (only, exclude, value) => (!only?.length || only.includes(value)) && !exclude?.includes(value)

test('un menú propio muestra solo su categoría, también sin gastos', () => {
  assert.deepEqual(customOptions([{category: 'Otros: Peajes'}, {category: gym}], menus).map(o => o.label), ['Gimnasio', 'Peajes'])
  assert.deepEqual(customOptions([], menus).map(o => o.value), [gym])
  assert.notEqual(categoryOf({category: gym}, menus).Icon, categoryOf({category: gym}).Icon)
  assert.deepEqual([gym, 'Otros', 'Comida'].map(category => inSection({category}, gym)), [true, false, false])
})
test('la tabla pide al servidor las mismas secciones que usan las gráficas', () => {
  for (const section of [0, 1, 2, 3, 4, 5, 6, gym])
    for (const category of [...cats, gym, 'Otros: Peajes']) {
      const {categories, exclude} = sectionCriteria(section)
      assert.equal(allows(categories, exclude, category), inSection({category}, section), `${section} ${category}`)
    }
  for (const section of [...sections.keys(), 'Otros: Clases'])
    for (const kind of [...kinds.map(k => k.value), 'Otros: Clases', 'Otros: Venta']) {
      const {kinds: only, exclude} = incomeCriteria(section)
      assert.equal(allows(only, exclude, kind), incomeInSection({kind}, section), `${section} ${kind}`)
    }
})
test('los filtros del desplegable como parámetros', () => {
  assert.deepEqual(['', 'mios', 'pago:c7', 'pago:a3', 'Agua'].map(filterCriteria), [{}, {shared: false}, {cardId: 7}, {accountId: 3, withCard: false}, {category: 'Agua'}])
  assert.equal(String(searchParams({q: '', year: 0, month: 3, shared: false, exclude: ['A', 'B'], kinds: []})), 'month=3&shared=false&exclude=A&exclude=B')
})
test('los tipos de ingreso propios se reúnen en Otros en la gráfica', () => {
  const rows = [{kind: 'Payroll', cents: 1}, {kind: 'Otros: Clases', cents: 1}]
  assert.equal(kindOf(rows[1], menus).label, 'Clases')
  assert.deepEqual(kindSeries(rows, menus).map(s => s.label), ['Nómina', 'Clases'])
  assert.deepEqual(kindSeries([...rows, {kind: 'Other', cents: 1}], menus).map(s => s.label), ['Nómina', 'Otros'])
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
