import {isTypeSection} from './custom.js'

export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
export const CARD='Tarjeta'
export const FOOD='Comida'
export const FUEL='Gasolina'
export const RENT='Alquiler'
export const home=[RENT,'Energía','Agua','Internet']
export const others=[FUEL,'Ropa','Ocio','Transporte','Salud','Otros']
export const cats=[CARD,...home,FOOD,...others]
export const groups=['Resto de tarjeta','Hogar','Comida','Resto de gastos']
/** La gasolina se lleva aparte: solo cuenta en su sección, nunca en los totales de gastos. */
export const apart=e=>e.category===FUEL
export const group=e=>e.category===CARD?0:home.includes(e.category)?1:e.category===FOOD?2:3
// Sumar cero evita un «−0,00 €».
export const money=n=>(n/100+0).toLocaleString('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'}).replace('-','−')
/** Importe con su signo: + lo que entra y − lo que sale. */
export const signed=cents=>(cents>0?'+':'')+money(cents)
/** Importe de un gasto, que se guarda en positivo: siempre con −. */
export const spent=cents=>signed(-cents)
export const percent=n=>(n*100).toFixed(1).replace('.',',')+' %'
export const parseCents=text=>Math.round(Number(text.trim().replace(',','.'))*100)
export const formatCents=cents=>(cents/100).toFixed(2).replace('.',',')
/** Céntimos como los espera un campo numérico: con punto, aunque el navegador enseñe la coma. */
export const centsToInput=cents=>(cents/100).toFixed(2)
export const formatDate=date=>date.split('-').reverse().join('/')
/** Fecha que cae unos días después de otra, o antes si son negativos. */
export const addDays=(date,days)=>new Date(Date.parse(date)+days*86_400_000).toISOString().slice(0,10)
/** «1 de febrero» */
export const longDate=date=>`${+date.slice(8)} de ${months[+date.slice(5,7)-1].toLowerCase()}`
/** «del 1 al 31 de enero», «del 21 de enero al 20 de febrero» o «el 1 de enero» */
export function longRange(from,to){
 if(from===to)return 'el '+longDate(from)
 return `del ${from.slice(0,7)===to.slice(0,7)?+from.slice(8):longDate(from)} al ${longDate(to)}`
}
/** Del primer al último movimiento, para saber desde cuándo hay datos. Vacío si no hay ninguno. */
export function dateRange(rows){
 if(!rows.length)return ''
 const dates=rows.map(r=>r.date).sort()
 return [...new Set([dates[0],dates.at(-1)])].map(formatDate).join(' – ')
}
/** Lo que suma un gasto: todo, salvo en un total de tarjeta, que solo suma lo que le queda sin detallar. */
const counted=e=>e.cents-(e.detailed??0)
export const total=rows=>rows.reduce((a,e)=>a+counted(e),0)
/**
 * Descuenta de cada total de tarjeta los gastos que lo detallan: los incluidos, pagados con lo mismo y en el mismo mes.
 * Así cada gasto suma en su categoría y nada se cuenta dos veces. Debe recibir todos los gastos, sin filtrar.
 */
export function detailCardTotals(expenses){
 const key=e=>paidWith(e)+'|'+e.date.slice(0,7)
 const pending=new Map()
 for(const e of expenses)if(e.included&&!apart(e))pending.set(key(e),(pending.get(key(e))??0)+e.cents)
 return expenses.map(e=>{
  if(e.category!==CARD)return e
  const detailed=Math.min(e.cents,pending.get(key(e))??0)
  pending.set(key(e),(pending.get(key(e))??0)-detailed)
  return {...e,detailed}
 })
}
export const month=e=>+e.date.slice(5,7)
// Páginas del menú: las tres primeras muestran todos los gastos menos la gasolina, que solo sale en la última; las demás, un grupo de categorías.
export const PAYMENTS_PAGE=2,REST_PAGE=5,FUEL_PAGE=6
/** `section` es una de esas páginas o, en un menú propio y en las pestañas de Resto de gastos, la categoría que muestra. */
export function inSection(e,section){
 if(isTypeSection(section))return e.category===section
 if(apart(e)||section===FUEL_PAGE)return apart(e)&&section===FUEL_PAGE
 return section<=PAYMENTS_PAGE||group(e)===section-2
}
/** Filtra por año, mes y sección del menú. Con año o mes 0, o sin sección, no se filtra por ellos. */
export function period(data,year,m=0,section=null){
  return data.filter(e=>(!year||e.date.startsWith(String(year)))&&(!m||month(e)===m)&&(section===null||inSection(e,section)))
}
/** Nombre de una cuenta o tarjeta con sus últimas cifras. */
export const entityLabel=entity=>entity.lastDigits?`${entity.name} ···· ${entity.lastDigits}`:entity.name
/** Clave de con qué se paga un gasto: su tarjeta o, si no hay, la cuenta. */
export const paidWith=e=>e.cardId?'c'+e.cardId:'a'+e.accountId
/** `methodOf` da el nombre de la tarjeta o cuenta de un gasto. */
export function csv(rows,methodOf=()=>''){
 const cell=x=>'"'+(/^[=+@\-\s]/.test(String(x))?"'":"")+String(x).replaceAll('"','""')+'"'
 const wallet=(e,field)=>e.refuel?formatCents(e.refuel[field]):''
 const lines=[['Fecha','Concepto','Descripción','Categoría','Tarjeta o cuenta','Reparto','Importe','Dentro del total de tarjeta','Ahorro Waylet','Saldo generado'],
  ...rows.map(e=>[formatDate(e.date),e.title,e.description??'',e.category,methodOf(e),e.shared?'Compartido':'Mío',formatCents(e.cents),e.included?'Sí':'No',wallet(e,'savedCents'),wallet(e,'earnedCents')])]
 return '﻿'+lines.map(r=>r.map(cell).join(';')).join('\r\n')
}
export const csvFile=(rows,year,methodOf)=>new File([csv(rows,methodOf)],'GestorPersonal-'+(year||'completo')+'.csv',{type:'text/csv'})
