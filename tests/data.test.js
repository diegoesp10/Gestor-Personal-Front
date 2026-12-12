import test from 'node:test'
import assert from 'node:assert/strict'
import {total,group,period,csv,isMonthly,parseCents} from '../src/finance.js'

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
 assert.match(csv(dec,true),/100,50";"0,00"/)
})
test('secundarios',()=>{
 const e=gasto('=prueba','Ocio',10000,'2027-01-11',{origin:'Manual'})
 assert.equal(total(period([e],2027,1,4),true),10000)
 assert.match(csv([e]),/'=prueba/)
})
test('fechas mensuales y sin origen en el CSV',()=>{
 const e=gasto('Luz','Energía',4500,'2026-11-01')
 assert.equal(isMonthly(e),true)
 assert.equal(isMonthly({...e,date:'2026-11-15'}),false)
 assert.equal(isMonthly({...e,origin:'Manual'}),false)
 assert.doesNotMatch(csv([e]),/Origen|Importado/)
})
test('importes escritos a mano',()=>{
 assert.equal(parseCents(' 12,5 '),1250)
 assert.equal(parseCents('0.29'),29)
 assert.equal(parseCents('1234567,89'),123456789)
})
