import React,{useEffect,useState} from 'react'
import {ArrowLeftRight,ArrowUpRight,CalendarDays,CreditCard,Fuel,House,LayoutDashboard,Plus,RefreshCw,ShoppingBag,Utensils,Wallet} from 'lucide-react'
import {AccountFilter} from './accounts/AccountFilter.jsx'
import {AccountsApp} from './accounts/AccountsApp.jsx'
import {ALL_ACCOUNTS,inAccount} from './accounts/accounts.js'
import {defaultMethod,methodsOf,paysOnlyApart} from './accounts/methods.js'
import {api,isSignedOut} from './api.js'
import {categoryOf,categoryOptions,categorySeries,customOptions,groupStyles,spendingOptions as baseOptions} from './categories.js'
import {expensePayload} from './ledger/receipts.js'
import {revealField} from './components/LedgerTitle.jsx'
import {AreaChart} from './components/AreaChart.jsx'
import {HeroCard} from './components/HeroCard.jsx'
import {ACCOUNTS,COMPARE,EXPENSES,INCOMES} from './components/AreaSwitch.jsx'
import {Layout} from './components/Layout.jsx'
import {Login} from './components/Login.jsx'
import {PageTitle} from './components/PageTitle.jsx'
import {Select} from './components/Select.jsx'
import {Sources} from './components/Sources.jsx'
import {TypeTrend} from './components/TypeTrend.jsx'
import {NEW_EXPENSE_FIELD} from './ledger/ExpenseEditor.jsx'
import {FuelSummary} from './fuel/FuelSummary.jsx'
import {SavingsChart} from './fuel/SavingsChart.jsx'
import {Stations} from './fuel/Stations.jsx'
import {CompareApp} from './compare/CompareApp.jsx'
import {IncomeApp} from './income/IncomeApp.jsx'
import {customName,isCustom} from './custom.js'
import {Ledger} from './ledger/Ledger.jsx'
import {MenusContext} from './menus/MenusContext.js'
import {EXPENSE_AREA} from './menus/menus.js'
import {useCustomMenus} from './menus/useCustomMenus.jsx'
import {matchesFilter,totalsBy} from './filters.js'
import {apart,dateRange,detailCardTotals,FOOD,FUEL,FUEL_PAGE,group,inSection,money,month,months,PAYMENTS_PAGE,period,RENT,total} from './finance.js'
import {chartView,DAY,MONTH,NONE,YEAR} from './grouping.js'
import {VIOLET} from './theme.js'

const pages=['Resumen','Movimientos','Tarjetas','Hogar','Comida','Otros gastos','Gasolina']
const titles={0:'Resumen de gastos',[PAYMENTS_PAGE]:'Tarjetas y cuentas'}
const icons=[LayoutDashboard,ArrowLeftRight,CreditCard,House,Utensils,ShoppingBag,Fuel]
const menu=pages.map((label,i)=>({id:i,label,Icon:icons[i],heading:i===PAYMENTS_PAGE?'Mis gastos':undefined}))
const savedArea=()=>{const saved=localStorage.getItem('area');return [ACCOUNTS,INCOMES,COMPARE].includes(saved)?saved:EXPENSES}
// Un menú propio no puede llamarse como una sección ni como una categoría de serie.
const takenNames=[...pages,...categoryOptions.map(o=>o.value)]
const defaultCategories={3:RENT,4:FOOD,[FUEL_PAGE]:FUEL}
const monthGroups=[{options:[{value:'0',label:'Todo el año'}]},{options:months.map((label,i)=>({value:String(i+1),label}))}]
const groupingGroups=[{options:[{value:NONE,label:'Sin agrupar'},{value:DAY,label:'Por día'},{value:MONTH,label:'Por mes'},{value:YEAR,label:'Por año'}]}]
const now=new Date(),current=now.getFullYear()
const pad=n=>String(n).padStart(2,'0')
const percent=(n,amount)=>amount?n/amount*100:0
const dateFor=(y,m)=>[y,pad(m),pad(Math.min(now.getDate(),new Date(y,m,0).getDate()))].join('-')

export function App(){
 const [signedOut,setSignedOut]=useState(false),[user,setUser]=useState(''),[data,setData]=useState(null),[accounts,setAccounts]=useState([]),[selectedAccount,setAccount]=useState(ALL_ACCOUNTS),[error,fail]=useState('')
 const [year,setYear]=useState(current),[m,setMonth]=useState(0),[page,setPage]=useState(0),[category,filter]=useState(''),[grouping,setGrouping]=useState(NONE),[saved,setSaved]=useState(null)
 const [area,setArea]=useState(savedArea),[menus,setMenus]=useState([]),[adding,setAdding]=useState(false)
 async function load(){
  try{
   const [session,expenses,accounts,menus]=await Promise.all([api('session'),api('expenses'),api('accounts'),api('menus')])
   setUser(session.username);setAccounts(accounts);setMenus(menus);setData(detailCardTotals(expenses));setSignedOut(false);fail('')
  }catch(e){
   if(isSignedOut(e))return signOut()
   fail('No se pudo actualizar. Comprueba la conexión e inténtalo de nuevo.')
  }
 }
 function signOut(){setData(null);setSignedOut(true);fail('')}
 useEffect(()=>{load()},[])
 const custom=customOptions(data??[],menus)
 const ownMenus=useCustomMenus(EXPENSE_AREA,{menus,change,page,taken:takenNames,options:custom,onOpen:(next=0)=>changePage(next)})
 if(signedOut)return <Login onAccess={load}/>
 if(!data)return <div className="grid place-content-center min-h-screen">{error?<button className="btn" onClick={load}>{error} Reintentar</button>:'Cargando gastos…'}</div>
 // La cuenta elegida filtra todas las áreas. Si se ha eliminado, se ven todas.
 const account=accounts.some(a=>a.id===selectedAccount)?selectedAccount:ALL_ACCOUNTS
 const shared={user,accounts,account,onAccount:changeAccount,onArea:changeArea,onLogout:logout,onSignedOut:signOut}
 if(area===ACCOUNTS)return <MenusContext value={{menus,change}}><AccountsApp {...shared} onOpen={openAccount} onChange={change} onReload={load}/></MenusContext>
 if(area===INCOMES)return <MenusContext value={{menus,change}}><IncomeApp {...shared}/></MenusContext>
 if(area===COMPARE)return <MenusContext value={{menus,change}}><CompareApp {...shared} expenses={data}/></MenusContext>
 const inScope=inAccount(data,account),methods=methodsOf(accounts),accountMethods=inAccount(methods,account)
 const inPage=period(inScope,0,0,page),rows=period(inPage,year,m),amount=total(rows)
 const years=[...new Set([year||current,current,current+1,...data.map(e=>Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
 const yearGroups=[{options:[{value:'0',label:'Todos los años'}]},{options:years.map(y=>({value:String(y),label:String(y)}))}]
 const spendingOptions=[...baseOptions,...custom]
 const draftCategory=[...categoryOptions,...custom].some(o=>o.value===category)?category:isCustom(page)?page:defaultCategories[page]??'Otros'
 const draftMethod=methods.find(o=>o.value===category)??defaultMethod(accountMethods,draftCategory)
 const draft={
  date:dateFor(year||current,m||now.getMonth()+1),category:draftCategory,
  accountId:draftMethod?.accountId,cardId:draftMethod?.cardId,
 }
 const summary=page<2
  ?groupStyles.map((style,i)=>({...style,value:style.label,target:i+2,n:total(rows.filter(e=>group(e)===i))}))
  // En tarjetas y cuentas salen todas, aunque estén a cero, menos las que solo pagan gasolina.
  :page===PAYMENTS_PAGE?totalsBy(accountMethods.filter(o=>!paysOnlyApart(o,data)),rows):totalsBy(spendingOptions,rows).filter(p=>p.n)
 const fuel=page===0?total(period(inScope,year,m,FUEL_PAGE)):0
 // Las gráficas solo enseñan el periodo elegido.
 const {points,...view}=chartView(inPage,grouping,year,m),chart={...view,year,m}
 const trend=<TypeTrend name="Gastos" {...chart} series={categorySeries(chart.rows,menus)} onSelect={selectBar} onBack={year&&m&&chart.unit===MONTH?()=>setM(0):undefined}/>
 function changeArea(value){setArea(value);setAdding(false);localStorage.setItem('area',value);window.scrollTo(0,0)}
 // El filtro de la tabla puede ser una tarjeta de otra cuenta.
 function changeAccount(id){setAccount(id);filter('')}
 // Abre todos los movimientos de una cuenta. Si solo paga gasolina, los enseña en su sección.
 function openAccount(target,id){
  changeAccount(id)
  if(target===EXPENSES){
   const rows=inAccount(data,id)
   setYear(0);setMonth(0);setPage(rows.length&&rows.every(apart)?FUEL_PAGE:1)
  }
  changeArea(target)
 }
 function changePage(i){setPage(i);setAdding(false);filter('');window.scrollTo(0,0)}
 function setM(n){setMonth(n);filter('')}
 function showInLedger(value){filter(value);document.getElementById('ledger').scrollIntoView({behavior:'smooth'})}
 function changeGrouping(value){
  setGrouping(value)
  // Agrupar por año solo tiene sentido con todos los años a la vista.
  if(value===YEAR){setYear(0);setM(0)}
 }
 // Pulsar un mes o un año filtra por él; volver a pulsarlo quita el filtro.
 function selectBar(key){
  if(chart.unit===DAY)return
  const selected=key===chart.selected
  if(chart.unit===YEAR)return setYear(selected?0:+key)
  setYear(+key.slice(0,4))
  setM(selected?0:+key.slice(5,7))
 }
 // Cambia solo los filtros que esconderían el gasto recién guardado.
 function reveal(expense){
  if(year)setYear(+expense.date.slice(0,4))
  if(m)setMonth(month(expense))
  if(account&&expense.accountId!==account)setAccount(ALL_ACCOUNTS)
  if(!inSection(expense,page))setPage(inSection(expense,FUEL_PAGE)?FUEL_PAGE:1)
  if(!matchesFilter(expense,category))filter('')
 }
 async function change(url,method,body){
  try{
   const result=await api(url,method,body)
   await load()
   return result
  }catch(e){if(isSignedOut(e))signOut();throw e}
 }
 async function save(id,body,items){
  const original=data.find(e=>e.id===id)?.receipts??[]
  const payload=body?expensePayload(body,original,items):null
  const route='expenses'+(id?'/'+id:'')+(payload instanceof FormData?'/with-receipts':'')
  const created=await change(route,body?id?'PUT':'POST':'DELETE',payload)
  if(body){reveal({...body,receipts:items});setSaved({id:id??created.id,date:body.date})}
 }
 async function logout(){try{await api('logout','POST');signOut()}catch{fail('No se pudo cerrar la sesión. Vuelve a intentarlo.')}}
 return <MenusContext value={{menus,change}}><Layout {...{area,page,user}} pages={[...menu,...ownMenus.pages]} onAdd={ownMenus.add} onArea={changeArea} onPage={changePage} onLogout={logout}>
 <header className="flex justify-between items-center gap-3"><PageTitle note="Finanzas personales" title={isCustom(page)?customName(page):titles[page]??pages[page]} onEdit={ownMenus.current&&(()=>ownMenus.edit(ownMenus.current))}/>
 <button className="primary" onClick={()=>adding?revealField(NEW_EXPENSE_FIELD):setAdding(true)}><Plus/>Añadir<span className="hidden sm:inline">gasto</span></button></header>
 <div className="flex gap-2 items-center flex-wrap"><div className="flex items-center gap-2"><CalendarDays className="hidden sm:block text-soft"/><Select label="Año" className="w-38" value={String(year)} groups={yearGroups} onChange={y=>{setYear(+y);filter('')}}/><Select label="Mes" className="w-38" value={String(m)} groups={monthGroups} onChange={n=>setM(+n)}/></div>
 <Select label="Agrupar" className="w-36" value={grouping} groups={groupingGroups} onChange={changeGrouping}/>
 <AccountFilter {...{accounts}} value={account} onChange={changeAccount}/>
 <button className="btn" aria-label="Actualizar movimientos" title="Actualizar" onClick={load}><RefreshCw/></button></div>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 {page!==1&&<>
 <div className="summary">
 <HeroCard label="Total gastado" cents={amount} note={[m?months[m-1]:year&&'Acumulado',year||dateRange(rows)||'Todos los años'].filter(Boolean).join(' · ')} className={page!==FUEL_PAGE&&summary.length%2?'':'max-xl:col-span-2'}/>
 {page===FUEL_PAGE?<FuelSummary rows={rows}/>:summary.map(({value,label,Icon,color,n,target})=><article key={value} className="panel" style={{'--tone':color}}><div className="flex items-center gap-2"><span className="symbol"><Icon/></span><span className="truncate" title={label}>{label}</span>{page===0&&<button onClick={()=>changePage(target)} className="ml-auto text-faint" aria-label={'Ver '+label}><ArrowUpRight/></button>}</div><strong>{money(n)}</strong><div className="flex items-center gap-3"><div className="bg-line h-1.5 rounded-full grow overflow-hidden"><div className="h-full rounded-full" style={{background:color,width:percent(n,amount)+'%'}}/></div><small>{percent(n,amount).toFixed(1).replace('.',',')} %</small></div></article>)}</div>
 {page===FUEL_PAGE?<>
  <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">{trend}<SavingsChart {...chart} onSelect={selectBar}/></div>
  <Stations rows={rows}/>
 </>:<>
  <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">{trend}<AreaChart title="Acumulado" points={points} color={VIOLET} empty="Sin gastos en este periodo."/></div>
  <Sources title="A dónde va" rows={rows} colorOf={e=>categoryOf(e,menus).color} nouns={['gasto','gastos']} onSelect={e=>showInLedger(e.category)}/>
 </>}
 </>}
 {fuel>0&&<p className="muted flex items-center gap-2"><Fuel className="shrink-0"/><span>La gasolina va aparte y no suma aquí: {money(fuel)} en este periodo. <button className="font-semibold text-accent-deep" onClick={()=>changePage(FUEL_PAGE)}>Ver gasolina</button></span></p>}
 {page===PAYMENTS_PAGE&&<button className="btn" onClick={()=>changeArea(ACCOUNTS)}><Wallet/>Gestionar cuentas y tarjetas</button>}
 <Ledger {...{year,methods,grouping,draft,adding,saved,custom}} onAdding={setAdding} month={m} accountId={account} section={page} version={data} filter={category} onFilter={filter} onSave={save} onSignedOut={signOut} key={page}/>
 {ownMenus.dialog}
 </Layout></MenusContext>
}
