import React,{useEffect,useState} from 'react'
import {ArrowLeftRight,ArrowUpRight,CalendarDays,CircleAlert,CreditCard,House,LayoutDashboard,LogOut,Plus,RefreshCw,ShoppingBag,SlidersHorizontal,Wallet} from 'lucide-react'
import {api,isSignedOut} from './api.js'
import {categoryStyle,colors} from './categories.js'
import {Access} from './components/Access.jsx'
import {Brand} from './components/Brand.jsx'
import {Distribution} from './components/Distribution.jsx'
import {Select} from './components/Select.jsx'
import {Trend} from './components/Trend.jsx'
import {NEW_EXPENSE_FIELD} from './ledger/ExpenseEditor.jsx'
import {Ledger,matchesCategory} from './ledger/Ledger.jsx'
import {cats,group,groups,home,money,month,months,period,total} from './finance.js'

const pages=['Resumen','Movimientos',...groups]
const icons=[LayoutDashboard,ArrowLeftRight,CreditCard,House,ShoppingBag]
const defaultCategories={2:'Tarjeta',3:'Alquiler'}
const monthGroups=[{options:[{value:'0',label:'Todo el año'}]},{options:months.map((label,i)=>({value:String(i+1),label}))}]
const now=new Date(),current=now.getFullYear()
const pad=n=>String(n).padStart(2,'0')
const dateFor=(y,m)=>[y,pad(m),pad(Math.min(now.getDate(),new Date(y,m,0).getDate()))].join('-')

function focusNewExpense(){
 const field=document.getElementById(NEW_EXPENSE_FIELD)
 field.scrollIntoView({behavior:'smooth',block:'center'})
 field.focus({preventScroll:true})
}

export function App(){
 // access: '' con la sesión abierta, 'login' o 'setup' si hay que identificarse.
 const [access,setAccess]=useState(''),[user,setUser]=useState(''),[data,setData]=useState(null),[error,fail]=useState('')
 const [year,setYear]=useState(current),[m,setMonth]=useState(0),[page,setPage]=useState(0),[category,filter]=useState(''),[savedId,setSavedId]=useState(null)
 const [half,split]=useState(localStorage.getItem('share')==='half')
 async function load(){
  try{
   const [session,expenses]=await Promise.all([api('session'),api('expenses')])
   setUser(session.username);setData(expenses);setAccess('');fail('')
  }catch(e){
   if(isSignedOut(e))return signOut()
   fail('No se pudo actualizar. Comprueba la conexión e inténtalo de nuevo.')
  }
 }
 async function signOut(){
  try{
   const {required}=await api('setup')
   setData(null);setAccess(required?'setup':'login');fail('')
  }catch{fail('No se pudo conectar. Inténtalo de nuevo.')}
 }
 useEffect(()=>{load()},[])
 if(access)return <Access key={access} mode={access} onAccess={load}/>
 if(!data)return <div className="grid place-content-center min-h-screen">{error?<button className="btn" onClick={load}>{error} Reintentar</button>:'Cargando gastos…'}</div>
 const annual=period(data,year,0,page),rows=period(annual,year,m),amount=total(rows,half)
 const years=[...new Set([year,current,current+1,...data.map(e=>Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
 const yearGroups=[{options:years.map(y=>({value:String(y),label:String(y)}))}]
 const draft={date:dateFor(year,m||now.getMonth()+1),category:cats.includes(category)?category:defaultCategories[page]??'Otros'}
 const missing=home.filter(c=>!data.some(e=>e.date.startsWith('2026-12')&&e.category===c&&!e.included))
 const labels=page===3?home:page===2?['Tarjeta']:page===4?cats.slice(5):groups
 const summary=labels.map((l,i)=>({l,i,n:total(rows.filter(e=>page<2?group(e)===i:e.category===l),half)})).filter(p=>page<2||p.n)
 function changePage(i){setPage(i);filter('');window.scrollTo(0,0)}
 function setM(n){setMonth(n);filter('')}
 // Cambia solo los filtros que esconderían el gasto recién guardado.
 function reveal(expense){
  setYear(+expense.date.slice(0,4))
  if(m)setMonth(month(expense))
  if(page>=2&&group(expense)!==page-2)setPage(1)
  if(!matchesCategory(expense,category))filter('')
 }
 async function save(id,body){
  try{
   const created=await api('expenses'+(id?'/'+id:''),body?id?'PUT':'POST':'DELETE',body)
   if(body){reveal(body);setSavedId(id??created.id)}
   await load()
  }catch(e){if(isSignedOut(e))await signOut();throw e}
 }
 async function logout(){try{await api('logout','POST');await signOut()}catch{fail('No se pudo cerrar la sesión. Vuelve a intentarlo.')}}
 return <div className="lg:pl-60">
 <aside><div className="flex justify-between items-center lg:mb-12"><Brand/><button className="lg:hidden" aria-label="Salir" onClick={logout}><LogOut/></button></div>
 <nav>{pages.map((p,i)=>{const Icon=icons[i];return <React.Fragment key={p}>{i===2&&<div className="hidden lg:block uppercase tracking-[.15em] text-[10px] font-semibold text-slate-400 ml-4 mt-9 mb-3">Mis gastos</div>}<button aria-current={page===i?'page':undefined} onClick={()=>changePage(i)}><Icon/>{p}</button></React.Fragment>})}</nav>
 <div className="hidden lg:flex items-center gap-3 mt-auto border-t border-white/10 pt-6"><span className="size-10 shrink-0 rounded-full bg-[#c4f589] text-[#20213f] grid place-items-center font-semibold">{user.slice(0,2).toUpperCase()}</span><div className="grow min-w-0"><span className="block truncate">{user}</span><p className="text-xs text-slate-400 mt-1">Personal</p></div><button title="Cerrar sesión" onClick={logout}><LogOut/></button></div></aside>
 <main className="mx-auto max-w-[1500px] px-4 sm:px-7 xl:px-10 pt-6 lg:pt-9 pb-28 lg:pb-10 space-y-5">
 <header className="flex justify-between items-center gap-3"><div><p className="muted mb-1 hidden sm:block">Finanzas personales</p><h1>{page===0?'Resumen de gastos':pages[page]}</h1></div>
 <button className="primary" onClick={focusNewExpense}><Plus/>Añadir<span className="hidden sm:inline">gasto</span></button></header>
 <div className="flex gap-2 items-center flex-wrap"><div className="flex items-center gap-2"><CalendarDays className="hidden sm:block text-slate-500"/><Select label="Año" className="w-26" value={String(year)} groups={yearGroups} onChange={y=>{setYear(+y);filter('')}}/><Select label="Mes" className="w-38" value={String(m)} groups={monthGroups} onChange={n=>setM(+n)}/></div>
 <button className="btn" aria-label="Actualizar movimientos" title="Actualizar" onClick={load}><RefreshCw/></button>
 <div className="flex gap-2 items-center sm:ml-auto"><SlidersHorizontal className="text-slate-400"/><span className="muted">Hogar</span><div className="flex bg-[#e8ebf3] rounded-xl p-1">{['Completo','Mi 50 %'].map((l,i)=><button key={l} className={'text-xs font-semibold py-2 px-3 rounded-lg '+(Number(half)===i?'bg-white shadow-sm':'text-slate-500')} onClick={()=>{split(!!i);localStorage.setItem('share',i?'half':'full')}}>{l}</button>)}</div></div></div>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 {page!==1&&<>
 <div className="summary">
 <article className="hero"><div className="flex items-center gap-2"><Wallet/>Total gastado</div><strong>{money(amount)}</strong><small>{m?months[m-1]:'Acumulado'} · {year}</small><svg className="waves" viewBox="0 0 330 145" preserveAspectRatio="none">{Array.from({length:26},(_,i)=><path key={i} d={'M-10 '+(146+3*i)+' Q125 '+(55+6*i)+' 207 '+(111+2*i)+' T360 '+(-50+5*i)}/>)}</svg></article>
 {summary.map(({l,i,n})=>{
 const idx=page===0?i:cats.indexOf(l),Icon=page===0?icons[2+i]:categoryStyle(l).Icon
 return <article key={l} className="panel"><div className="flex items-center gap-2"><span className="symbol" style={{background:colors[idx]+'20',color:colors[idx]}}><Icon/></span>{l}{page===0&&<button onClick={()=>changePage(i+2)} className="ml-auto text-slate-400" aria-label={'Ver '+l}><ArrowUpRight/></button>}</div><strong>{money(n)}</strong><div className="flex items-center gap-3"><div className="bg-slate-100 h-1.5 rounded-full grow overflow-hidden"><div className="h-full rounded-full" style={{background:colors[idx],width:(amount?n/amount*100:0)+'%'}}/></div><small>{(amount?n/amount*100:0).toFixed(1).replace('.',',')} %</small></div></article>})}</div>
 <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5"><Trend {...{annual,year,m,half,setM}}/><Distribution {...{rows,half}} filter={c=>{filter(c);document.getElementById('ledger').scrollIntoView({behavior:'smooth'})}}/></div>
 </>}
 {year===2026&&(!m||m===12)&&![2,4].includes(page)&&missing.length>0&&<p className="muted flex items-center gap-2"><CircleAlert className="text-amber-600 shrink-0"/>Diciembre incompleto. Falta registrar {missing.join(', ').toLowerCase()}.</p>}
 <Ledger {...{rows,half,year,category,draft,savedId}} onFilter={filter} onSave={save} key={[year,m,page,category].join('-')}/>
 </main></div>
}
