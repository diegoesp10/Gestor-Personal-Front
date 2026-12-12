import React,{useEffect,useState} from 'react'
import {ArrowLeftRight,ArrowUpRight,CalendarDays,CircleAlert,CreditCard,House,LayoutDashboard,LogOut,Plus,RefreshCw,ShoppingBag,SlidersHorizontal,Utensils,Wallet} from 'lucide-react'
import {api,isSignedOut} from './api.js'
import {categoryOptions,groupStyles} from './categories.js'
import {Brand} from './components/Brand.jsx'
import {Distribution} from './components/Distribution.jsx'
import {Login} from './components/Login.jsx'
import {Select} from './components/Select.jsx'
import {SharePanel} from './components/SharePanel.jsx'
import {Trend} from './components/Trend.jsx'
import {NEW_EXPENSE_FIELD} from './ledger/ExpenseEditor.jsx'
import {Ledger} from './ledger/Ledger.jsx'
import {PaymentManager} from './payments/PaymentManager.jsx'
import {METHOD_PREFIX,methodId,methodOptions,unassignedOption} from './payments/methods.js'
import {matchesFilter,SHARED,totalsBy} from './filters.js'
import {CARD,FOOD,FULL,group,home,inSection,MINE,money,month,months,PARTNER,PAYMENTS_PAGE,period,sharedByDefault,total} from './finance.js'
import {DAY,MONTH,NONE,YEAR} from './grouping.js'

const pages=['Resumen','Movimientos','Tarjetas','Hogar','Comida','Otros gastos']
const titles={0:'Resumen de gastos',[PAYMENTS_PAGE]:'Tarjetas y cuentas'}
const views=[[FULL,'Completo'],[MINE,'Mi parte'],[PARTNER,'Mi pareja']]
const savedView=()=>{const saved=localStorage.getItem('share');return views.some(([v])=>v===saved)?saved:FULL}
const icons=[LayoutDashboard,ArrowLeftRight,CreditCard,House,Utensils,ShoppingBag]
const defaultCategories={3:'Alquiler',4:FOOD}
const monthGroups=[{options:[{value:'0',label:'Todo el año'}]},{options:months.map((label,i)=>({value:String(i+1),label}))}]
const groupingGroups=[{options:[{value:NONE,label:'Sin agrupar'},{value:DAY,label:'Por día'},{value:MONTH,label:'Por mes'},{value:YEAR,label:'Por año'}]}]
const now=new Date(),current=now.getFullYear()
const pad=n=>String(n).padStart(2,'0')
const percent=(n,amount)=>amount?n/amount*100:0
const dateFor=(y,m)=>[y,pad(m),pad(Math.min(now.getDate(),new Date(y,m,0).getDate()))].join('-')

function focusNewExpense(){
 const field=document.getElementById(NEW_EXPENSE_FIELD)
 field.scrollIntoView({behavior:'smooth',block:'center'})
 field.focus({preventScroll:true})
}

export function App(){
 const [signedOut,setSignedOut]=useState(false),[user,setUser]=useState(''),[data,setData]=useState(null),[methods,setMethods]=useState([]),[error,fail]=useState('')
 const [year,setYear]=useState(current),[m,setMonth]=useState(0),[page,setPage]=useState(0),[category,filter]=useState(''),[grouping,setGrouping]=useState(NONE),[savedId,setSavedId]=useState(null)
 const [view,setView]=useState(savedView)
 async function load(){
  try{
   const [session,expenses,methods]=await Promise.all([api('session'),api('expenses'),api('payment-methods')])
   setUser(session.username);setMethods(methods);setData(expenses);setSignedOut(false);fail('')
  }catch(e){
   if(isSignedOut(e))return signOut()
   fail('No se pudo actualizar. Comprueba la conexión e inténtalo de nuevo.')
  }
 }
 function signOut(){setData(null);setSignedOut(true);fail('')}
 useEffect(()=>{load()},[])
 if(signedOut)return <Login onAccess={load}/>
 if(!data)return <div className="grid place-content-center min-h-screen">{error?<button className="btn" onClick={load}>{error} Reintentar</button>:'Cargando gastos…'}</div>
 const inPage=period(data,0,0,page),inPeriod=period(inPage,year,m)
 // Con la vista de la pareja solo quedan los gastos compartidos.
 const section=view===PARTNER?inPage.filter(e=>e.shared):inPage,annual=period(section,year),rows=period(annual,0,m),amount=total(rows,view)
 const options=page===PAYMENTS_PAGE?[...methodOptions(methods),unassignedOption]:categoryOptions
 const years=[...new Set([year||current,current,current+1,...data.map(e=>Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
 const yearGroups=[{options:[{value:'0',label:'Todos los años'}]},{options:years.map(y=>({value:String(y),label:String(y)}))}]
 const draftCategory=categoryOptions.some(o=>o.value===category)?category:page===PAYMENTS_PAGE&&!methods.length?CARD:defaultCategories[page]??'Otros'
 const draft={
  date:dateFor(year||current,m||now.getMonth()+1),category:draftCategory,
  shared:view===PARTNER||category===SHARED||sharedByDefault(draftCategory),
  paymentMethodId:category.startsWith(METHOD_PREFIX)?methodId(category):page===PAYMENTS_PAGE?methods[0]?.id:null,
 }
 const missing=home.filter(c=>!data.some(e=>e.date.startsWith('2026-12')&&e.category===c&&!e.included))
 const summary=page<2
  ?groupStyles.map((style,i)=>({...style,value:style.label,target:i+2,n:total(rows.filter(e=>group(e)===i),view)}))
  // En tarjetas y cuentas salen todas, aunque estén a cero.
  :totalsBy(options,rows,view).filter(p=>p.n||p.kind)
 // La gráfica muestra todo el periodo y resalta la parte filtrada.
 const chart=grouping===YEAR?{rows:period(section,0,m),selected:year?String(year):null}
  :grouping===DAY?{rows,selected:null}
  :{rows:annual,selected:year&&m?year+'-'+pad(m):null}
 function changeView(value){setView(value);localStorage.setItem('share',value)}
 function changePage(i){setPage(i);filter('');window.scrollTo(0,0)}
 function setM(n){setMonth(n);filter('')}
 function showInLedger(value){filter(value);document.getElementById('ledger').scrollIntoView({behavior:'smooth'})}
 function changeGrouping(value){
  setGrouping(value)
  // Agrupar por año solo tiene sentido con todos los años a la vista.
  if(value===YEAR){setYear(0);setM(0)}
 }
 // Pulsar un mes o un año filtra por él; volver a pulsarlo quita el filtro.
 function selectBar(key){
  if(grouping===DAY)return
  const selected=key===chart.selected
  if(grouping===YEAR)return setYear(selected?0:+key)
  setYear(+key.slice(0,4))
  setM(selected?0:+key.slice(5,7))
 }
 // Cambia solo los filtros que esconderían el gasto recién guardado.
 function reveal(expense){
  if(year)setYear(+expense.date.slice(0,4))
  if(m)setMonth(month(expense))
  if(!inSection(expense,page))setPage(1)
  if(view===PARTNER&&!expense.shared)changeView(FULL)
  if(!matchesFilter(expense,category))filter('')
 }
 async function change(url,method,body){
  try{
   const result=await api(url,method,body)
   await load()
   return result
  }catch(e){if(isSignedOut(e))signOut();throw e}
 }
 async function save(id,body){
  const created=await change('expenses'+(id?'/'+id:''),body?id?'PUT':'POST':'DELETE',body)
  if(body){reveal(body);setSavedId(id??created.id)}
 }
 async function logout(){try{await api('logout','POST');signOut()}catch{fail('No se pudo cerrar la sesión. Vuelve a intentarlo.')}}
 return <div className="lg:pl-60">
 <aside><div className="flex justify-between items-center lg:mb-12"><Brand/><button className="lg:hidden" aria-label="Salir" onClick={logout}><LogOut/></button></div>
 <nav>{pages.map((p,i)=>{const Icon=icons[i];return <React.Fragment key={p}>{i===2&&<div className="hidden lg:block uppercase tracking-[.15em] text-[10px] font-semibold text-slate-400 ml-4 mt-9 mb-3">Mis gastos</div>}<button aria-current={page===i?'page':undefined} onClick={()=>changePage(i)}><Icon/>{p}</button></React.Fragment>})}</nav>
 <div className="hidden lg:flex items-center gap-3 mt-auto border-t border-white/10 pt-6"><span className="size-10 shrink-0 rounded-full bg-[#c4f589] text-[#20213f] grid place-items-center font-semibold">{user.slice(0,2).toUpperCase()}</span><div className="grow min-w-0"><span className="block truncate">{user}</span><p className="text-xs text-slate-400 mt-1">Personal</p></div><button title="Cerrar sesión" onClick={logout}><LogOut/></button></div></aside>
 <main className="mx-auto max-w-[1500px] px-4 sm:px-7 xl:px-10 pt-6 lg:pt-9 pb-28 lg:pb-10 space-y-5">
 <header className="flex justify-between items-center gap-3"><div><p className="muted mb-1 hidden sm:block">Finanzas personales</p><h1>{titles[page]??pages[page]}</h1></div>
 <button className="primary" onClick={focusNewExpense}><Plus/>Añadir<span className="hidden sm:inline">gasto</span></button></header>
 <div className="flex gap-2 items-center flex-wrap"><div className="flex items-center gap-2"><CalendarDays className="hidden sm:block text-slate-500"/><Select label="Año" className="w-38" value={String(year)} groups={yearGroups} onChange={y=>{setYear(+y);filter('')}}/><Select label="Mes" className="w-38" value={String(m)} groups={monthGroups} onChange={n=>setM(+n)}/></div>
 <Select label="Agrupar" className="w-36" value={grouping} groups={groupingGroups} onChange={changeGrouping}/>
 <button className="btn" aria-label="Actualizar movimientos" title="Actualizar" onClick={load}><RefreshCw/></button>
 <div className="flex gap-2 items-center sm:ml-auto"><SlidersHorizontal className="text-slate-400"/><span className="muted">Ver</span><div className="flex bg-[#e8ebf3] rounded-xl p-1">{views.map(([value,label])=><button key={value} aria-pressed={view===value} className={'text-xs font-semibold py-2 px-3 rounded-lg '+(view===value?'bg-white shadow-sm':'text-slate-500')} onClick={()=>changeView(value)}>{label}</button>)}</div></div></div>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 {page!==1&&<>
 <div className="summary">
 <article className={'hero '+(summary.length%2?'':'max-xl:col-span-2')}><div className="flex items-center gap-2"><Wallet/>{view===FULL?'Total gastado':view===MINE?'Mi parte':'Parte de mi pareja'}</div><strong>{money(amount)}</strong><small>{m?months[m-1]:'Acumulado'} · {year||'Todos los años'}</small><svg className="waves" viewBox="0 0 330 145" preserveAspectRatio="none">{Array.from({length:26},(_,i)=><path key={i} d={'M-10 '+(146+3*i)+' Q125 '+(55+6*i)+' 207 '+(111+2*i)+' T360 '+(-50+5*i)}/>)}</svg></article>
 {summary.map(({value,label,Icon,color,n,target})=><article key={value} className="panel"><div className="flex items-center gap-2"><span className="symbol" style={{background:color+'20',color}}><Icon/></span><span className="truncate" title={label}>{label}</span>{page===0&&<button onClick={()=>changePage(target)} className="ml-auto text-slate-400" aria-label={'Ver '+label}><ArrowUpRight/></button>}</div><strong>{money(n)}</strong><div className="flex items-center gap-3"><div className="bg-slate-100 h-1.5 rounded-full grow overflow-hidden"><div className="h-full rounded-full" style={{background:color,width:percent(n,amount)+'%'}}/></div><small>{percent(n,amount).toFixed(1).replace('.',',')} %</small></div></article>)}</div>
 <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5"><Trend {...{...chart,view,year,m,grouping}} onSelect={selectBar}/><Distribution {...{rows,view,options}} filter={showInLedger}/></div>
 </>}
 {(page<2||inPeriod.some(e=>e.shared))&&<SharePanel rows={inPeriod} onFilter={showInLedger}/>}
 {page===PAYMENTS_PAGE&&<PaymentManager {...{methods}} expenses={data} onChange={change}/>}
 {year===2026&&(!m||m===12)&&(page<2||page===3)&&missing.length>0&&<p className="muted flex items-center gap-2"><CircleAlert className="text-amber-600 shrink-0"/>Diciembre incompleto. Falta registrar {missing.join(', ').toLowerCase()}.</p>}
 <Ledger {...{rows,view,year,methods,grouping,draft,savedId}} filter={category} onFilter={filter} onSave={save} key={[year,m,page,category,grouping,view,...methods.map(p=>p.id)].join('-')}/>
 </main></div>
}
