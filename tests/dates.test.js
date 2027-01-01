import test from 'node:test'
import assert from 'node:assert/strict'
import {addDays, longRange} from '../src/finance.js'
import {datePresets, FROM, parseDate, pickDay, sameRange, TO} from '../src/search/dates.js'
import {NO_RANGE, rangeError} from '../src/search/search.js'

test('una fecha escrita a mano vale cuando está completa y existe', () => {
  for (const text of ['14/12/2026', '14-12-2026', '14.12.2026', '14 12 2026', '14122026', ' 14/12/2026 ']) assert.equal(parseDate(text), '2026-12-14', text)
  assert.equal(parseDate('1/2/2027'), '2027-02-01')
  assert.equal(parseDate('29/02/2028'), '2028-02-29')
  for (const text of ['', '14', '14/12', '14/12/26', '14/12/202', '31/02/2027', '29/02/2027', '00/01/2027', '14/13/2026', '01/01/1899', '01/01/2101', 'hoy']) assert.equal(parseDate(text), null, text)
})

test('en el calendario se elige desde y después hasta', () => {
  assert.deepEqual(pickDay(NO_RANGE, FROM, '2026-12-10'), {range: {from: '2026-12-10', to: ''}, next: TO})
  assert.deepEqual(pickDay({from: '2026-12-10', to: ''}, TO, '2026-12-20'), {range: {from: '2026-12-10', to: '2026-12-20'}, next: null})
  assert.deepEqual(pickDay({from: '2026-12-10', to: ''}, TO, '2026-12-10').range, {from: '2026-12-10', to: '2026-12-10'})
  assert.deepEqual(pickDay(NO_RANGE, TO, '2026-12-20'), {range: {from: '', to: '2026-12-20'}, next: null})
})

test('elegir fechas al revés no deja un periodo imposible', () => {
  const range = {from: '2026-12-10', to: '2026-12-20'}
  assert.deepEqual(pickDay(range, TO, '2026-12-05'), {range: {from: '2026-12-05', to: ''}, next: TO})
  assert.deepEqual(pickDay(range, FROM, '2026-12-25').range, {from: '2026-12-25', to: ''})
  assert.deepEqual(pickDay(range, FROM, '2026-12-15').range, {from: '2026-12-15', to: '2026-12-20'})
})

test('periodos habituales, también al cambiar de año', () => {
  const ranges = now => Object.fromEntries(datePresets(now).map(({label, range}) => [label, [range.from, range.to]]))
  assert.deepEqual(ranges('2027-01-01'), {
    Hoy: ['2027-01-01', '2027-01-01'], 'Últimos 7 días': ['2026-12-26', '2027-01-01'], 'Este mes': ['2027-01-01', '2027-01-31'],
    'Mes pasado': ['2026-12-01', '2026-12-31'], 'Este año': ['2027-01-01', '2027-12-31'],
  })
  assert.deepEqual(ranges('2028-03-31')['Mes pasado'], ['2028-02-01', '2028-02-29'])
  assert.deepEqual(ranges('2026-12-15')['Este mes'], ['2026-12-01', '2026-12-31'])
  for (const {range} of datePresets()) assert.equal(rangeError(range), '')
  assert.ok(sameRange(NO_RANGE, {from: '', to: ''}))
})

test('fechas dentro de una frase', () => {
  assert.equal(longRange('2027-01-01', '2027-01-31'), 'del 1 al 31 de enero')
  assert.equal(longRange('2026-12-21', '2027-01-20'), 'del 21 de diciembre al 20 de enero')
  assert.equal(longRange('2027-01-05', '2027-01-05'), 'el 5 de enero')
  assert.equal(addDays('2027-03-01', -1), '2027-02-28')
})
