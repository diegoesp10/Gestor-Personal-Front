export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
export const CARD='Tarjeta'
export const FOOD='Comida'
export const home=['Alquiler','Energía','Agua','Internet']
export const others=['Ropa','Ocio','Transporte','Salud','Otros']
export const cats=[CARD,...home,FOOD,...others]
export const groups=['Tarjetas','Hogar','Comida','Otros gastos']
const HOME_GROUP=1
export const group=e=>e.category===CARD?0:home.includes(e.category)?HOME_GROUP:e.category===FOOD?2:3
export const money=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'})
export const parseCents=text=>Math.round(Number(text.trim().replace(',','.'))*100)
export const formatCents=cents=>(cents/100).toFixed(2).replace('.',',')
export const formatDate=date=>date.split('-').reverse().join('/')
export const cost=(e,half)=>half&&group(e)===HOME_GROUP?Math.round(e.cents/2):e.cents
export const total=(rows,half)=>rows.reduce((a,e)=>a+(e.included?0:cost(e,half)),0)
export const month=e=>+e.date.slice(5,7)
/** Filtra por año, mes y sección del menú. Con año o mes 0 no se filtra por ellos. */
export function period(data,year,m=0,section=0){
  return data.filter(e=>(!year||e.date.startsWith(String(year)))&&(!m||month(e)===m)&&(section<2||group(e)===section-2))
}
export const cardLabel=card=>`${card.name} ···· ${card.lastDigits}`
export function csv(rows,half,cards=[]){
 const cell=x=>'"'+(/^[=+@\-\s]/.test(String(x))?"'":"")+String(x).replaceAll('"','""')+'"'
 const cardOf=e=>{const card=cards.find(c=>c.id===e.cardId);return card?cardLabel(card):''}
 const lines=[['Fecha','Concepto','Descripción','Categoría','Tarjeta','Importe original','Importe computado','Desglose'],
  ...rows.map(e=>[formatDate(e.date),e.title,e.description??'',e.category,cardOf(e),formatCents(e.cents),formatCents(e.included?0:cost(e,half)),e.included?'Sí':'No'])]
 return '﻿'+lines.map(r=>r.map(cell).join(';')).join('\r\n')
}
export function exportRows(rows,half,year,cards){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv(rows,half,cards)],{type:'text/csv;charset=utf-8'}))
 a.download='GestorPersonal-'+(year||'completo')+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
