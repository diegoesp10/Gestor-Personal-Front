import test from 'node:test'
import assert from 'node:assert/strict'
import {chargedMonth, chargedPeriod, chargeNote, CREDIT, DEBIT, unpaidCents} from '../src/accounts/cards.js'
import {methodsOf} from '../src/accounts/methods.js'
import {styleOf} from '../src/accounts/movements.js'

const credit = {id: 7, accountId: 2, kind: CREDIT, name: 'Visa', lastDigits: null, nextCharge: {date: '2027-02-01', cents: 60000}}
const debit = {id: 8, accountId: 2, kind: DEBIT, name: 'Débito', lastDigits: null, nextCharge: null}

test('un cobro incluye los gastos del mes anterior, también en enero', () => {
  assert.deepEqual([chargedPeriod({date: '2027-01-01'}), chargedPeriod({date: '2027-02-01'})], [[2026, 12], [2027, 1]])
  assert.equal(chargedMonth({date: '2027-01-01'}), 'diciembre de 2026')
})

test('lo pagado con crédito dice si ya se ha cobrado; el día del cobro, ya lo está', () => {
  assert.equal(chargeNote('2027-02-01', '2027-01-31'), 'Se cobra el 01/02/2027')
  assert.equal(chargeNote('2027-02-01', '2027-02-01'), 'En el cobro del 01/02/2027')
})

test('solo queda por cobrar lo de las tarjetas de crédito', () => {
  assert.equal(unpaidCents({cards: [credit, debit, {...credit, id: 9, nextCharge: {date: '2027-02-01', cents: 150}}]}), 60150)
  assert.equal(unpaidCents({cards: []}), 0)
  assert.deepEqual(methodsOf([{id: 2, kind: 'Bank', name: 'Banco', cards: [credit, debit]}]).map(m => !!m.isCredit), [true, false, false])
})

test('un cobro tiene su propio aspecto entre los movimientos', () => {
  assert.equal(styleOf({isCharge: true, type: 'Cobro de tarjeta'}).label, 'Cobro de tarjeta')
})
