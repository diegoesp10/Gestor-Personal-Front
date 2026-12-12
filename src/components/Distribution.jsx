import React from 'react'
import {PieChart} from 'lucide-react'
import {colors} from '../categories.js'
import {cats,money,total} from '../finance.js'

export function Distribution({rows,half,filter}){
 const amount=total(rows,half)
 const parts=cats.map((c,i)=>({c,i,n:total(rows.filter(e=>e.category===c),half)})).filter(p=>p.n).sort((a,b)=>b.n-a.n)
 let start=0
 const stops=parts.map(p=>{const from=start;start+=100*p.n/amount;return colors[p.i]+' '+from+'% '+start+'%'})
 return <section className="panel p-5 sm:p-6"><div className="flex justify-between items-center"><h2>Distribución</h2><PieChart className="text-slate-400"/></div>
 <div className="flex items-center justify-around gap-4 min-h-52 pt-4 sm:pt-6">
 <div className="donut" style={{background:amount?'conic-gradient('+stops.join(',')+')':'#e9edf4'}}><div><strong className="text-2xl font-bold">{parts.length}</strong><span className="muted">{parts.length===1?'categoría':'categorías'}</span></div></div>
 <div className="grow max-w-56 min-w-0">{parts.map(p=><button key={p.c} title={money(p.n)} onClick={()=>filter(p.c)} className="flex w-full items-center gap-2 py-2 text-[13px] hover:text-violet-700"><i className="size-2 rounded-full shrink-0" style={{background:colors[p.i]}}/><span className="truncate">{p.c}</span><b className="ml-auto tabular-nums whitespace-nowrap">{(p.n/amount*100).toFixed(1).replace('.',',')} %</b></button>)}{!amount&&<span className="muted">Sin gastos computados</span>}</div></div></section>
}
