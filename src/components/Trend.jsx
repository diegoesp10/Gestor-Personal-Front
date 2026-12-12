import React,{useState} from 'react'
import {money,month,months,total} from '../finance.js'

export function Trend({year,annual,half,m,setM}){
 const [hover,point]=useState(0)
 const values=months.map((_,i)=>total(annual.filter(e=>month(e)===i+1),half))
 const step=Math.max(100,Math.ceil(Math.max(...values)/40000)*10000)
 const focus=hover||m
 return <section className="panel p-5 sm:p-6">
 <div className="flex items-center justify-between gap-2"><h2>Evolución mensual</h2><span className="chip">{year}</span></div>
 <div className="muted h-8 mt-1">{focus?months[focus-1]+' · '+money(values[focus-1]):'Selecciona una barra para ver el mes'}</div>
 <div className="relative h-44 ml-12 mt-3 mb-7 flex">
 {[0,1,2,3,4].map(t=><div key={t} style={{bottom:t*25+'%'}} className="absolute w-full border-b border-dashed border-slate-200"><span className="absolute right-full pr-2 -translate-y-1/2 text-[11px] text-slate-500 whitespace-nowrap">{(t*step/100).toLocaleString('es-ES')} €</span></div>)}
 {values.map((v,i)=><button key={i} aria-label={months[i]+' '+money(v)} aria-pressed={m===i+1} className="column" onClick={()=>setM(m===i+1?0:i+1)} onMouseEnter={()=>point(i+1)} onMouseLeave={()=>point(0)} onBlur={()=>point(0)}>
 <span style={{height:(v/(4*step)*100)+'%',background:focus===i+1?'#4936ba':focus?'#d7d4fc':'#7566ec'}}/>
 <b className="hidden sm:inline">{months[i].slice(0,3)}</b><b className="sm:hidden">{months[i][0]}</b></button>)}</div></section>
}
