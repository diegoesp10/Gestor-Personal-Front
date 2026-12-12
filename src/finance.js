export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
export const home=['Alquiler','Energía','Agua','Internet']
export const cats=['Tarjeta',...home,'Comida','Transporte','Ocio','Salud','Otros']
export const groups=['Tarjeta','Hogar','Secundarios']
export const group=e=>e.category==='Tarjeta'?0:home.includes(e.category)?1:2
export const money=n=>(n/100).toLocaleString('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'})
export const parseCents=text=>Math.round(Number(text.trim().replace(',','.'))*100)
export const formatCents=cents=>(cents/100).toFixed(2).replace('.',',')
export const cost=(e,half)=>half&&group(e)===1?Math.round(e.cents/2):e.cents
export const total=(rows,half)=>rows.reduce((a,e)=>a+(e.included?0:cost(e,half)),0)
export const month=e=>+e.date.slice(5,7)
// Los gastos importados son totales del mes: el día 1 solo es una referencia.
export const isMonthly=e=>e.origin!=='Manual'&&e.date.endsWith('-01')
export function period(data,year,m=0,section=0){
  return data.filter(e=>e.date.startsWith(String(year))&&(!m||month(e)===m)&&(section<2||group(e)===section-2))
}
export function csv(rows,half){
 const cell=x=>'"'+(/^[=+@\-\s]/.test(String(x))?"'":"")+String(x).replaceAll('"','""')+'"'
 const lines=[['Fecha','Concepto','Categoría','Importe original','Importe computado','Desglose'],...rows.map(e=>[isMonthly(e)?e.date.slice(0,7):e.date,e.title,e.category,formatCents(e.cents),formatCents(e.included?0:cost(e,half)),e.included?'Sí':'No'])]
 return '\ufeff'+lines.map(r=>r.map(cell).join(';')).join('\r\n')
}
export function exportRows(rows,half,year){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv(rows,half)],{type:'text/csv;charset=utf-8'}))
 a.download='GestorPersonal-'+year+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
