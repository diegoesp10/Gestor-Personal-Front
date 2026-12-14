import test from 'node:test'
import assert from 'node:assert/strict'
import {customOptions, groupsWithCustom, newCategory, categoryOf} from '../src/categories.js'
import {matchesFilter} from '../src/filters.js'
import {detailCardTotals, period, total} from '../src/finance.js'
import {safeUrl, validateReceipts, expensePayload} from '../src/ledger/receipts.js'

const date = '2026-12-14'
const fuel = {category:'Gasolina', date, cents:4500, included:true, accountId:1, cardId:1}
test('la gasolina va aparte: ni suma en otros gastos ni descuenta de la tarjeta', () => {
  const rows = detailCardTotals([fuel, {...fuel, category:'Tarjeta', included:false, cents:10000}])
  assert.deepEqual([0,1,2,5,6].map(page => total(period(rows,2026,12,page))),[10000,10000,10000,0,4500])
  // Acotar las fechas de la sección Gasolina no la vacía.
  assert.equal(total(period(period(rows,0,0,6),2026,12)),4500)
  assert.equal(categoryOf(fuel).label,'Gasolina')
  assert.ok(matchesFilter(fuel,'Gasolina'))
})
test('categoría personalizada reutilizable, sin duplicados', () => {
  const category = newCategory(' Peajes ', [])
  const options = customOptions([{category}, {category}, fuel])
  assert.equal(options.length,1)
  assert.equal(newCategory('peajes', options),category)
  assert.equal(newCategory('Gasolina', options),null)
  assert.equal(categoryOf({category}).label,'Peajes')
  assert.ok(groupsWithCustom(options).some(g => g.options.some(o => o.value===category)))
})
test('enlaces web y filtros de tickets', () => {
  assert.equal(safeUrl('https://example.com/a?b=1'),'https://example.com/a?b=1')
  for (const bad of ['file:///tmp/x','javascript:alert(1)','https://a:b@host/t','data:,abc','//host',''])
    assert.equal(safeUrl(bad),null)
  assert.ok(matchesFilter({receipts:[{id:1}]},'tickets'))
  assert.ok(!matchesFilter(fuel,'tickets'))
})
test('límites de archivos y tickets', () => {
  const mb = 1024*1024
  const files = ['a.pdf','a.JPG','a.jpeg','a.png','a.webp'].map(name=>({file:{name, size:mb}}))
  assert.equal(validateReceipts(files),'')
  assert.ok(validateReceipts([...files,files[0]]))
  assert.ok(validateReceipts([{file:{name:'a.pdf',size:8*mb+1}}]))
  assert.ok(validateReceipts([{file:{name:'x.html',size:100}}]))
  assert.ok(validateReceipts(Array(3).fill({file:{name:'x.png',size:7*mb}})))
})
test('un envío con archivos, enlaces y bajas; la edición simple usa JSON', () => {
  const old = [{id:1}, {id:2}]
  assert.equal(expensePayload(fuel,old,old),fuel)
  const file = new File(['%PDF-1.6\n%%EOF'],'ticket.pdf',{type:'application/pdf'})
  const url = 'https://example.org/t'
  const form = expensePayload(fuel,old,[old[1],{file},{url}])
  assert.deepEqual(JSON.parse(form.get('payload')),{expense:fuel,remove:[1],links:[url]})
  assert.equal(form.get('files').name,'ticket.pdf')
  assert.deepEqual(JSON.parse(expensePayload(fuel,old,[]).get('payload')).remove,[1,2])
})
