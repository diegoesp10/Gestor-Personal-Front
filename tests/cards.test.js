import test from 'node:test'
import assert from 'node:assert/strict'
import {CALENDAR_MONTH, chargedMonth, chargedNote, chargeNote, CREDIT, cycleDays, DEBIT, LAST_DAY, periodOf, periodsSince, unpaidCents} from '../src/accounts/cards.js'
import {methodsOf} from '../src/accounts/methods.js'
import {styleOf} from '../src/accounts/movements.js'

const credit = {id: 7, accountId: 2, kind: CREDIT, name: 'Visa', lastDigits: null, unpaid: [{date: '2027-02-01', cents: 60000}]}
const debit = {id: 8, accountId: 2, kind: DEBIT, name: 'Débito', lastDigits: null, unpaid: []}

test('un cobro dice el mes que incluye o, si no es un mes natural, sus fechas', () => {
  const natural = {chargedFrom: '2026-12-01', chargedTo: '2026-12-31'}, other = {chargedFrom: '2026-12-21', chargedTo: '2027-01-20'}
  assert.deepEqual([chargedMonth(natural), chargedMonth(other)], [{year: 2026, month: 12}, null])
  assert.equal(chargedMonth({chargedFrom: '2027-02-01', chargedTo: '2027-02-28'})?.month, 2)
  assert.equal(chargedNote(natural), 'Lo gastado en diciembre de 2026')
  assert.equal(chargedNote(other), 'Lo gastado del 21/12/2026 al 20/01/2027')
})

test('cada fecha cae en un periodo, que se cobra el primer día de cobro después del cierre', () => {
  const cases = [
    ['2027-01-15', CALENDAR_MONTH, '2027-01-01', '2027-01-31', '2027-02-01'],
    ['2026-12-31', CALENDAR_MONTH, '2026-12-01', '2026-12-31', '2027-01-01'],
    ['2027-01-20', {closingDay: 20, chargeDay: 1}, '2026-12-21', '2027-01-20', '2027-02-01'],
    ['2027-01-21', {closingDay: 20, chargeDay: 1}, '2027-01-21', '2027-02-20', '2027-03-01'],
    ['2027-01-03', {closingDay: 5, chargeDay: 10}, '2026-12-06', '2027-01-05', '2027-01-10'],
    ['2026-12-30', {closingDay: 25, chargeDay: LAST_DAY}, '2026-12-26', '2027-01-25', '2027-01-31'],
    ['2028-02-10', {closingDay: LAST_DAY, chargeDay: LAST_DAY}, '2028-02-01', '2028-02-29', '2028-03-31'],
  ]
  for (const [day, cycle, from, to, date] of cases) assert.deepEqual(periodOf(day, cycle), {from, to, date}, day)
  assert.deepEqual([cycleDays.length, cycleDays.at(-1).value], [29, LAST_DAY])
})

test('al cambiar los días se ve cómo queda cada periodo desde el que sigue abierto', () => {
  assert.deepEqual(periodsSince('2027-01-01', {closingDay: 20, chargeDay: 1}, '2027-01-25'),
    [{from: '2027-01-01', to: '2027-01-20', date: '2027-02-01'}, {from: '2027-01-21', to: '2027-02-20', date: '2027-03-01'}])
  assert.equal(periodsSince('2027-01-01', CALENDAR_MONTH, '2027-01-01').length, 1)
})

test('lo pagado con crédito dice si ya se ha cobrado; el día del cobro, ya lo está', () => {
  assert.equal(chargeNote('2027-02-01', '2027-01-31'), 'Se cobra el 01/02/2027')
  assert.equal(chargeNote('2027-02-01', '2027-02-01'), 'En el cobro del 01/02/2027')
})

test('solo queda por cobrar lo de las tarjetas de crédito', () => {
  assert.equal(unpaidCents({cards: [credit, debit, {...credit, id: 9, unpaid: [{date: '2027-02-01', cents: 150}, {date: '2027-03-01', cents: 50}]}]}), 60200)
  assert.equal(unpaidCents({cards: []}), 0)
  assert.deepEqual(methodsOf([{id: 2, kind: 'Bank', name: 'Banco', cards: [credit, debit]}]).map(m => !!m.isCredit), [true, false, false])
})

test('un cobro tiene su propio aspecto entre los movimientos', () => {
  assert.equal(styleOf({isCharge: true, type: 'Cobro de tarjeta'}).label, 'Cobro de tarjeta')
})
