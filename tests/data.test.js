import test from 'node:test'
import assert from 'node:assert/strict'
import {total,group,period,csv,parseCents} from '../src/finance.js'
import {chartBars,DAY,groupRows,MONTH,YEAR} from '../src/grouping.js'

// Datos inventados: los gastos reales no se guardan en el repositorio.
const gasto=(title,category,cents,date,extra)=>({title,category,cents,date,included:false,origin:'Importado',...extra})
const data=[
 gasto('Tarjeta','Tarjeta',51000,'2026-11-01'),
 gasto('Alquiler','Alquiler',60000,'2026-11-01'),
 gasto('Tarjeta','Tarjeta',30000,'2026-12-01'),
 gasto('Internet','Internet',2001,'2026-12-01'),
 gasto('Comida','Comida',10050,'2026-12-01',{included:true}),
]

test('totales por grupo, sin sumar los desgloses',()=>{
 assert.equal(total(data.filter(e=>group(e)===0)),81000)
 assert.equal(total(data.filter(e=>group(e)===1)),62001)
 assert.equal(total(data.filter(e=>group(e)===2)),0)
 assert.equal(total(data),143001)
})
test('hogar compartido y desglose',()=>{
 const dec=period(data,2026,12)
 assert.equal(total(dec),32001)
 assert.equal(total(dec,true),31001)
 assert.equal(total(period(data,2026,12,3),true),1001)
 assert.equal(total(period(data,2026,12,4)),0)
 assert.equal(period(data,2026,12,4).length,1)
 assert.match(csv(dec,true),/100,50";"0,00"/)
})
test('otros gastos',()=>{
 const e=gasto('=prueba','Ocio',10000,'2027-01-11',{origin:'Manual'})
 assert.equal(total(period([e],2027,1,5),true),10000)
 assert.match(csv([e]),/'=prueba/)
})
test('el CSV lleva el día exacto, la descripción y la tarjeta, pero no el origen',()=>{
 const e=gasto('Súper','Tarjeta',4500,'2026-11-01',{description:'Compra semanal',cardId:7})
 const text=csv([e],false,[{id:7,name:'Visa',lastDigits:'1234'}])
 assert.match(text,/"01\/11\/2026";"Súper";"Compra semanal";"Tarjeta";"Visa ···· 1234"/)
 assert.doesNotMatch(text,/Origen|Importado/)
})
test('agrupar por día, mes y año',()=>{
 const rows=[...data,gasto('Cine','Ocio',900,'2027-02-14')]
 const labels=grouping=>groupRows(rows,grouping).map(g=>[g.label,total(g.rows)])
 assert.deepEqual(labels(DAY),[['01/11/2026',111000],['01/12/2026',32001],['14/02/2027',900]])
 assert.deepEqual(labels(MONTH),[['Noviembre 2026',111000],['Diciembre 2026',32001],['Febrero 2027',900]])
 assert.deepEqual(labels(YEAR),[['2026',143001],['2027',900]])
})
test('barras de la gráfica con los huecos a cero',()=>{
 const rows=[...data,gasto('Cine','Ocio',900,'2028-02-14')]
 const keys=(...args)=>chartBars(rows,...args).map(b=>b.key)
 assert.deepEqual(keys(YEAR,0,0),['2026','2027','2028'])
 assert.equal(keys(MONTH,2026,0).length,12)
 assert.deepEqual([keys(MONTH,0,0)[0],keys(MONTH,0,0).at(-1),keys(MONTH,0,0).length],['2026-11','2028-02',16])
 assert.equal(keys(DAY,2028,2).length,29)
 assert.deepEqual(keys(DAY,0,0),['2026-11-01','2026-12-01','2028-02-14'])
 assert.deepEqual(chartBars([],YEAR,0,0),[])
})
test('importes escritos a mano',()=>{
 assert.equal(parseCents(' 12,5 '),1250)
 assert.equal(parseCents('0.29'),29)
 assert.equal(parseCents('1234567,89'),123456789)
})
