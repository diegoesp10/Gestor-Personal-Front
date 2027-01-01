import test from 'node:test'
import assert from 'node:assert/strict'
import {csv,detailCardTotals,group,parseCents,period,total,signed,spent} from '../src/finance.js'
import {matchesFilter} from '../src/filters.js'
import {chartBars,chartView,DAY,groupRows,MONTH,NONE,periodLabel,YEAR} from '../src/grouping.js'

// Datos inventados: los gastos reales no se guardan en el repositorio.
const gasto=(title,category,cents,date,extra)=>({title,category,cents,date,included:false,shared:category==='Alquiler',accountId:2,cardId:category==='Tarjeta'||category==='Comida'?1:null,origin:'Importado',...extra})
const data=detailCardTotals([
 gasto('Tarjeta','Tarjeta',51000,'2026-11-01'),
 gasto('Alquiler','Alquiler',60000,'2026-11-01'),
 gasto('Tarjeta','Tarjeta',30000,'2026-12-01'),
 gasto('Internet','Internet',2001,'2026-12-01',{shared:true}),
 gasto('Comida','Comida',10050,'2026-12-01',{included:true}),
])

test('totales por grupo, sin contar nada dos veces',()=>{
 assert.equal(total(data.filter(e=>group(e)===0)),70950)
 assert.equal(total(data.filter(e=>group(e)===1)),62001)
 assert.equal(total(data.filter(e=>group(e)===2)),10050)
 assert.equal(total(data),143001)
})
test('lo compartido cuenta entero y el desglose no se repite',()=>{
 const dec=period(data,2026,12)
 assert.equal(total(dec),32001)
 assert.equal(total(period(data,2026,12,3)),2001)
 assert.equal(total(period(data,2026,12,4)),10050)
 assert.equal(period(data,2026,12,4).length,1)
})
test('las gráficas siguen al año y al mes elegidos',()=>{
 const rows=[gasto('A','Ocio',100,'2025-12-05'),gasto('B','Ocio',50,'2026-01-09'),gasto('C','Ocio',30,'2026-03-01'),gasto('D','Ocio',20,'2026-04-01')]
 const view=(...args)=>{const {unit,selected,rows:shown,points}=chartView(rows,...args);return [unit,selected,shown.map(e=>e.title).join(''),points.at(-1)?.cents??null]}
 assert.deepEqual(view(NONE,0,0),[MONTH,null,'ABCD',200])
 assert.deepEqual(view(NONE,2026,0),[MONTH,null,'BCD',100])
 // Un mes con gastos se ve dentro de su año; uno a cero, vacío.
 assert.deepEqual(view(NONE,2026,3),[MONTH,'2026-03','BCD',80])
 assert.deepEqual(view(MONTH,2026,2),[MONTH,'2026-02','',null])
 assert.deepEqual(view(DAY,2026,3),[DAY,null,'C',80])
 assert.deepEqual(view(YEAR,2026,0),[YEAR,'2026','BCD',100])
 assert.deepEqual(view(YEAR,2024,0),[YEAR,'2024','',null])
 assert.deepEqual([[2026,1],[2026,0],[0,1],[0,0]].map(p=>periodLabel(...p)),['Enero 2026','2026','Enero','Todos los años'])
})
test('el total de una tarjeta se detalla sin contarse dos veces',()=>{
 const dec=period(data,2026,12)
 const sum=filter=>total(dec.filter(e=>matchesFilter(e,filter)))
 assert.deepEqual([sum('Comida'),sum('Tarjeta'),sum('pago:c1'),sum('pago:a2'),sum('')],[10050,19950,30000,2001,32001])
})
test('solo detallan los gastos incluidos, de la misma tarjeta y mes',()=>{
 const detail=extra=>detailCardTotals([gasto('T','Tarjeta',1000,'2026-12-01'),gasto('C','Comida',300,'2026-12-20',{included:true,...extra})])
 assert.equal(total(detail({})),1000)
 assert.equal(total(detail({included:false})),1300)
 assert.equal(total(detail({cardId:9})),1300)
 assert.equal(total(detail({date:'2026-11-20'})),1300)
 // Si lo detallado supera al total, manda lo detallado.
 assert.equal(total(detail({cents:1500})),1500)
})
test('otros gastos',()=>{
 const e=gasto('=prueba','Ocio',10000,'2027-01-11',{origin:'Manual'})
 assert.equal(total(period([e],2027,1,5)),10000)
 assert.match(csv([e]),/'=prueba/)
})
test('el CSV lleva el día exacto, la descripción y la tarjeta, pero no el origen',()=>{
 const e=gasto('Súper','Comida',4501,'2026-11-01',{description:'Compra semanal',cardId:7,shared:true})
 const text=csv([e],({cardId})=>cardId===7?'Visa ···· 1234':'')
 assert.match(text,/"01\/11\/2026";"Súper";"Compra semanal";"Comida";"Visa ···· 1234";"Compartido";"45,01";"No"/)
 assert.doesNotMatch(text,/Origen|Importado|parte|pareja/)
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

test('los gastos se escriben con − y los ingresos con +, y el cero sin signo', () => {
  const plain = text => text.replace(/\s/g, ' ')
  assert.deepEqual([spent(123456), signed(123456), signed(-50), spent(0), signed(0)].map(plain), ['−1.234,56 €', '+1.234,56 €', '−0,50 €', '0,00 €', '0,00 €'])
})
