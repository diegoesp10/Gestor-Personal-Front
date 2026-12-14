import test from 'node:test'
import assert from 'node:assert/strict'
import {newTransfer, OUTSIDE, transferAccounts, transferOf, transferPayload, transferTitle} from '../src/accounts/transfers.js'

const accounts = [
  {id: 2, kind: 'Bank', name: 'Banco', lastDigits: null},
  {id: 3, kind: 'Cash', name: 'Efectivo', lastDigits: null},
  {id: 1, kind: 'Wallet', name: 'Monedero', lastDigits: null},
]

test('una transferencia se nombra por la otra cuenta', () => {
  assert.equal(transferTitle({isIncome: true, otherAccountId: 2}, accounts), 'Desde Banco')
  assert.equal(transferTitle({isIncome: false, otherAccountId: 3}, accounts), 'A Efectivo')
  assert.equal(transferTitle({isIncome: false, otherAccountId: null}, accounts), 'A otra cuenta mía')
})

test('al editarla desde cualquiera de sus cuentas sale y llega a las mismas', () => {
  const movement = {id: 9, date: '2026-01-02', cents: 500, description: null}
  const out = transferOf({...movement, isIncome: false, otherAccountId: 3}, 2)
  assert.deepEqual(transferOf({...movement, isIncome: true, otherAccountId: 2}, 3), out)
  assert.deepEqual([out.from, out.to], [2, 3])
  assert.equal(transferOf({...movement, isIncome: true, otherAccountId: null}, 3).from, OUTSIDE)
})

test('una nueva sale de la cuenta abierta y nunca va a la misma ni a un monedero', () => {
  assert.deepEqual(newTransfer(accounts), {from: 2, to: 3})
  assert.deepEqual(newTransfer(accounts, 3), {from: 3, to: 2})
  assert.deepEqual(newTransfer([accounts[0]]), {from: 2, to: OUTSIDE})
  assert.deepEqual(transferAccounts(accounts).map(a => a.id), [2, 3, OUTSIDE])
})

test('la cuenta de fuera viaja vacía', () => {
  assert.deepEqual(transferPayload({date: '2026-01-02', cents: 500, description: ' ', from: OUTSIDE, to: 3}),
    {date: '2026-01-02', cents: 500, description: null, fromAccountId: null, toAccountId: 3})
})
