export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
export const CARD='Tarjeta'
export const FOOD='Comida'
export const home=['Alquiler','Energía','Agua','Internet']
export const others=['Ropa','Ocio','Transporte','Salud','Otros']
export const cats=[CARD,...home,FOOD,...others]
export const groups=['Total de tarjeta','Hogar','Comida','Otros gastos']
export const group=e=>e.category===CARD?0:home.includes(e.category)?1:e.category===FOOD?2:3
export const money=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'})
export const parseCents=text=>Math.round(Number(text.trim().replace(',','.'))*100)
export const formatCents=cents=>(cents/100).toFixed(2).replace('.',',')
export const formatDate=date=>date.split('-').reverse().join('/')
export const sharedByDefault=category=>home.includes(category)
// Qué parte de los gastos compartidos se cuenta. Los demás son siempre 100 % del usuario.
export const FULL='full',MINE='half',PARTNER='partner'
// El céntimo suelto de un importe impar lo paga el usuario: las dos partes suman siempre el total.
const myShare=e=>e.shared?Math.round(e.cents/2):e.cents
export const cost=(e,view=FULL)=>view===MINE?myShare(e):view===PARTNER?e.cents-myShare(e):e.cents
export const total=(rows,view)=>rows.reduce((a,e)=>a+(e.included?0:cost(e,view)),0)
/** Separa lo que es solo del usuario de lo compartido, con la parte de cada uno. */
export function split(rows){
 const shared=rows.filter(e=>e.shared)
 return {own:total(rows.filter(e=>!e.shared)),shared:total(shared),mine:total(shared,MINE),partner:total(shared,PARTNER)}
}
export const month=e=>+e.date.slice(5,7)
// Páginas del menú: 0 y 1 muestran todo; 2, lo pagado con tarjetas y cuentas; las demás, un grupo de categorías.
export const PAYMENTS_PAGE=2
export function inSection(e,section){
 if(section<PAYMENTS_PAGE)return true
 return section===PAYMENTS_PAGE?!!e.paymentMethodId||e.category===CARD:group(e)===section-2
}
/** Filtra por año, mes y sección del menú. Con año o mes 0 no se filtra por ellos. */
export function period(data,year,m=0,section=0){
  return data.filter(e=>(!year||e.date.startsWith(String(year)))&&(!m||month(e)===m)&&inSection(e,section))
}
export const methodLabel=method=>`${method.name} ···· ${method.lastDigits}`
export function csv(rows,methods=[]){
 const cell=x=>'"'+(/^[=+@\-\s]/.test(String(x))?"'":"")+String(x).replaceAll('"','""')+'"'
 const methodOf=e=>{const method=methods.find(p=>p.id===e.paymentMethodId);return method?methodLabel(method):''}
 const computed=(e,view)=>formatCents(e.included?0:cost(e,view))
 const lines=[['Fecha','Concepto','Descripción','Categoría','Tarjeta o cuenta','Reparto','Importe','Mi parte','Parte de mi pareja','Desglose'],
  ...rows.map(e=>[formatDate(e.date),e.title,e.description??'',e.category,methodOf(e),e.shared?'Compartido':'Mío',formatCents(e.cents),computed(e,MINE),computed(e,PARTNER),e.included?'Sí':'No'])]
 return '﻿'+lines.map(r=>r.map(cell).join(';')).join('\r\n')
}
export function exportRows(rows,year,methods){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv(rows,methods)],{type:'text/csv;charset=utf-8'}))
 a.download='GestorPersonal-'+(year||'completo')+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
