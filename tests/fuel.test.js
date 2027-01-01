import test from 'node:test'
import assert from 'node:assert/strict'
import {csv, FUEL_PAGE, inSection} from '../src/finance.js'
import {fuelStats, stationTotals} from '../src/fuel/fuel.js'

// Datos inventados: los gastos reales no se guardan en el repositorio.
const refuel = (cents, savedCents, earnedCents, station, extra) =>
  ({title: 'Repostaje', category: 'Gasolina', date: '2026-01-10', cents, refuel: {time: '10:00:00', station, savedCents, earnedCents}, ...extra})
const rows = [
  refuel(4500, 500, 101, 'Norte'),
  refuel(3000, 0, 0, 'Sur'),
  refuel(2500, 1000, 200, 'Norte', {shared: true}),
  {title: 'Sin Waylet', category: 'Gasolina', date: '2026-01-11', cents: 9900},
]

test('cifras de los repostajes, sin contar la gasolina pagada de otra forma', () => {
  assert.deepEqual(fuelStats(rows), {count: 3, paid: 10000, saved: 1500, earned: 301, average: 3333, discount: 1500 / 11500})
  assert.deepEqual(fuelStats([]), {count: 0, paid: 0, saved: 0, earned: 0, average: 0, discount: 0})
})
test('estaciones de mayor a menor, con el resto agrupado', () => {
  assert.deepEqual(stationTotals(rows), [{name: 'Norte', count: 2, paid: 7000}, {name: 'Sur', count: 1, paid: 3000}])
  const many = [5, 4, 3, 2, 1].map(n => refuel(n * 100, 0, 0, 'E' + n))
  assert.deepEqual(stationTotals(many, 2).map(s => [s.name, s.paid]), [['E5', 500], ['E4', 400], ['Otras 3 estaciones', 600]])
  assert.deepEqual(stationTotals(many, 2).map(s => !!s.rest), [false, false, true])
  assert.equal(stationTotals(many, 4).length, 5)
})
test('la sección Gasolina solo lleva gasolina', () => {
  assert.equal(inSection(rows[0], FUEL_PAGE), true)
  assert.equal(inSection({category: 'Ropa'}, FUEL_PAGE), false)
})
test('el CSV lleva el ahorro y el saldo generado', () => {
  assert.match(csv(rows), /"45,00";"No";"5,00";"1,01"/)
  assert.match(csv([rows[3]]), /"No";"";""$/)
})
