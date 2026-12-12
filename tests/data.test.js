import test from 'node:test'
import assert from 'node:assert/strict'
import {csv,FULL,group,MINE,parseCents,PARTNER,period,sharedByDefault,split,total} from '../src/finance.js'
import {chartBars,DAY,groupRows,MONTH,YEAR} from '../src/grouping.js'

// Datos inventados: los gastos reales no se guardan en el repositorio.
const gasto=(title,category,cents,date,extra)=>({title,category,cents,date,included:false,shared:sharedByDefault(category),paymentMethodId:null,origin:'Importado',...extra})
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
test('cada parte de lo compartido y el desglose',()=>{
 const dec=period(data,2026,12)
 assert.equal(total(dec),32001)
 assert.equal(total(dec,MINE),31001)
 assert.equal(total(dec,PARTNER),1000)
 assert.equal(total(period(data,2026,12,3),MINE),1001)
 assert.equal(total(period(data,2026,12,4)),0)
 assert.equal(period(data,2026,12,4).length,1)
})
test('solo el hogar es compartido si no se indica otra cosa',()=>{
 assert.deepEqual(['Alquiler','Energía','Agua','Internet','Comida','Ropa','Tarjeta'].map(sharedByDefault),[true,true,true,true,false,false,false])
 assert.deepEqual(split(data),{own:81000,shared:62001,mine:31001,partner:31000})
 const cena=gasto('Cena','Comida',3000,'2026-12-05',{shared:true})
 assert.deepEqual([FULL,MINE,PARTNER].map(v=>total([cena],v)),[3000,1500,1500])
})
test('tarjetas y cuentas reúne cualquier gasto pagado con ellas',()=>{
 const rows=[...data,gasto('Súper','Comida',900,'2026-12-03',{paymentMethodId:7})]
 assert.equal(total(period(rows,2026,12,2)),30900)
 assert.equal(total(period(rows,2026,12,4)),900)
})
test('otros gastos',()=>{
 const e=gasto('=prueba','Ocio',10000,'2027-01-11',{origin:'Manual'})
 assert.equal(total(period([e],2027,1,5),MINE),10000)
 assert.match(csv([e]),/'=prueba/)
})
test('el CSV lleva el día exacto, la descripción y la tarjeta, pero no el origen',()=>{
 const e=gasto('Súper','Comida',4501,'2026-11-01',{description:'Compra semanal',paymentMethodId:7,shared:true})
 const text=csv([e],[{id:7,name:'Visa',lastDigits:'1234'}])
 assert.match(text,/"01\/11\/2026";"Súper";"Compra semanal";"Comida";"Visa ···· 1234";"Compartido";"45,01";"22,51";"22,50"/)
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
