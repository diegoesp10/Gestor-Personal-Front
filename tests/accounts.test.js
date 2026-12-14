import test from 'node:test'
import assert from 'node:assert/strict'
import {accountGroups, inAccount, incomeAccounts, moneyByKind, usualAccount} from '../src/accounts/accounts.js'
import {defaultMethod, methodGroups, methodsOf, paysOnlyApart} from '../src/accounts/methods.js'

const account = (id, kind, name, balanceCents, cards = []) => ({id, kind, name, lastDigits: null, balanceCents, cards})
const bank = account(2, 'Bank', 'Banco', 5000, [{id: 7, accountId: 2, name: 'Visa', lastDigits: '1234'}])
const cash = account(3, 'Cash', 'Efectivo', -200)
const wallet = account(1, 'Wallet', 'Monedero', null)
const accounts = [bank, cash, wallet]

test('el dinero se separa en bancos y efectivo, sin los monederos', () => {
  const {total, digital, cash: hand} = moneyByKind(accounts)
  assert.deepEqual([total.cents, digital.cents, hand.cents], [4800, 5000, -200])
  assert.deepEqual([total.count, total.pending], [2, 0])
})

test('sin ningún saldo conocido no hay total, y los que faltan se cuentan', () => {
  assert.deepEqual(moneyByKind([{...bank, balanceCents: null}]).total, {cents: null, pending: 1, count: 1})
  assert.deepEqual(moneyByKind([{...bank, balanceCents: null}, cash]).total, {cents: -200, pending: 1, count: 2})
})

test('un ingreso nuevo propone la cuenta del último de su tipo y, si no hay, un banco', () => {
  const incomes = [{kind: 'Football', accountId: 3}, {kind: 'Football', accountId: 2}, {kind: 'Other', accountId: 99}]
  assert.deepEqual(['Football', 'Payroll', 'Other'].map(kind => usualAccount(accounts, incomes, kind)), [3, 2, 2])
  assert.equal(usualAccount([cash], [], 'Payroll'), 3)
  assert.equal(usualAccount([wallet], [], 'Payroll'), undefined)
  assert.deepEqual(incomeAccounts(accounts).map(a => a.id), [2, 3])
})

test('las formas de pago son las tarjetas, con su cuenta, y las cuentas', () => {
  const methods = methodsOf(accounts)
  assert.deepEqual(methods.map(m => [m.value, m.accountId, m.cardId]), [['pago:c7', 2, 7], ['pago:a2', 2, null], ['pago:a3', 3, null], ['pago:a1', 1, null]])
  assert.deepEqual(methodGroups(methods).map(g => g.label), ['Tarjetas', 'Cuentas', 'Efectivo', 'Monederos'])
  assert.deepEqual(['Agua', 'Comida'].map(c => defaultMethod(methods, c).value), ['pago:a2', 'pago:c7'])
  assert.equal(defaultMethod(inAccount(methods, 3), 'Comida').value, 'pago:a3')
  assert.equal(defaultMethod([], 'Comida'), undefined)
})

test('una cuenta que solo paga gasolina va aparte', () => {
  const [, , , fuelOnly] = methodsOf(accounts)
  assert.equal(paysOnlyApart(fuelOnly, []), false)
  assert.equal(paysOnlyApart(fuelOnly, [{accountId: 1, category: 'Gasolina'}]), true)
  assert.equal(paysOnlyApart(fuelOnly, [{accountId: 1, category: 'Gasolina'}, {accountId: 1, category: 'Ocio'}]), false)
})

test('filtra por cuenta solo si hay una elegida', () => {
  const rows = [{accountId: 2}, {accountId: 3}]
  assert.deepEqual([inAccount(rows, 0), inAccount(rows, 3)], [rows, [rows[1]]])
  assert.deepEqual(accountGroups(accounts).map(g => g.options[0].value), ['2', '3', '1'])
})
