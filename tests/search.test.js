import assert from 'node:assert/strict'
import test from 'node:test'
import {BY_AMOUNT, BY_DATE, BY_TITLE, BY_TYPE, DEFAULT_SORT, NO_RANGE, nextSort, rangeError, searchPeriod} from '../src/search/search.js'

test('pulsar una cabecera ordena por ella y, al repetir, le da la vuelta', () => {
  assert.deepEqual(nextSort(DEFAULT_SORT, BY_DATE), {by: BY_DATE, desc: false})
  assert.deepEqual(nextSort(DEFAULT_SORT, BY_AMOUNT), {by: BY_AMOUNT, desc: true})
  assert.deepEqual(nextSort(DEFAULT_SORT, BY_TYPE), {by: BY_TYPE, desc: false})
  assert.deepEqual(nextSort({by: BY_TITLE, desc: false}, BY_TITLE), {by: BY_TITLE, desc: true})
})

test('las fechas a medio escribir o al revés no se buscan', () => {
  assert.equal(rangeError(NO_RANGE), '')
  assert.equal(rangeError({from: '2026-01-01', to: ''}), '')
  assert.equal(rangeError({from: '2026-01-01', to: '2026-01-01'}), '')
  assert.match(rangeError({from: '0002-01-01', to: ''}), /año/)
  assert.match(rangeError({from: '2026-01-02', to: '2026-01-01'}), /posterior/)
})

test('las fechas pedidas en la tabla mandan sobre el año y el mes de la página', () => {
  const period = {year: 2026, month: 3}
  assert.deepEqual(searchPeriod(period, 'luz 12,50', NO_RANGE), period)
  assert.deepEqual(searchPeriod(period, '', {from: '2025-01-01', to: ''}), {from: '2025-01-01', to: ''})
  for (const query of ['14/12/2025', '2025-12-14', 'luz 12/2025']) assert.deepEqual(searchPeriod(period, query, NO_RANGE), {})
  assert.deepEqual(searchPeriod(period, '14/12', NO_RANGE), {year: 2026})
})
