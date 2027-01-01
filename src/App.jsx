import React,{useEffect,useState} from 'react'
import {ArrowLeftRight,ArrowUpRight,CalendarDays,CreditCard,Fuel,House,LayoutDashboard,Plus,RefreshCw,ShoppingBag,Utensils,Wallet} from 'lucide-react'
import {AccountFilter} from './accounts/AccountFilter.jsx'
import {AccountsApp} from './accounts/AccountsApp.jsx'
import {ALL_ACCOUNTS,inAccount} from './accounts/accounts.js'
import {chargedMonth} from './accounts/cards.js'
import {defaultMethod,methodsOf,methodValue,paysOnlyApart} from './accounts/methods.js'
import {api,isSignedOut} from './api.js'
import {expenseMovement} from './accounts/movements.js'
import {ALL_REST,categoryOf,categoryOptions,categorySeries,customOptions,groupStyles,menuTypes,restTabs,sectionOf,spendingOptions as baseOptions} from './categories.js'
import {expensePayload} from './ledger/receipts.js'
import {revealField} from './components/LedgerTitle.jsx'
import {AreaChart} from './components/AreaChart.jsx'
import {HeroCard} from './components/HeroCard.jsx'
import {ACCOUNTS,COMPARE,EXPENSES,FINANCE,INCOMES,isFinanceArea,TRAINING} from './components/AreaSwitch.jsx'
import {Layout} from './components/Layout.jsx'
import {Login} from './components/Login.jsx'
import {PageTitle} from './components/PageTitle.jsx'
import {Select} from './components/Select.jsx'
import {Sources} from './components/Sources.jsx'
import {TypePicker} from './components/TypePicker.jsx'
import {TypeTrend} from './components/TypeTrend.jsx'
import {NEW_EXPENSE_FIELD} from './ledger/ExpenseEditor.jsx'
import {FuelSummary} from './fuel/FuelSummary.jsx'
import {SavingsChart} from './fuel/SavingsChart.jsx'
import {Stations} from './fuel/Stations.jsx'
import {CompareApp} from './compare/CompareApp.jsx'
import {IncomeApp} from './income/IncomeApp.jsx'
import {isTypeSection} from './custom.js'
import {LatestMovements} from './latest/LatestMovements.jsx'
import {Ledger} from './ledger/Ledger.jsx'
import {MenusContext} from './menus/MenusContext.js'
import {EXPENSE_AREA} from './menus/menus.js'
import {useCustomMenus} from './menus/useCustomMenus.jsx'
import {CATEGORY,matchesFilters,METHOD,totalsBy} from './filters.js'
import {NO_PICKS} from './search/filters.js'
import {apart,CARD,dateRange,detailCardTotals,FOOD,FUEL,FUEL_PAGE,group,inSection,month,months,PAYMENTS_PAGE,period,RENT,REST_PAGE,spent,total} from './finance.js'
import {chartView,DAY,MONTH,NONE,YEAR} from './grouping.js'
import {useRefresh} from './pwa/useRefresh.js'
import {TrainingApp} from './training/TrainingApp.jsx'
import {VIOLET} from './theme.js'

const pages=['Resumen','Movimientos','Tarjetas','Hogar','Comida','Resto de gastos','Gasolina']
const titles={0:'Resumen de gastos',[PAYMENTS_PAGE]:'Tarjetas y cuentas'}
const icons=[LayoutDashboard,ArrowLeftRight,CreditCard,House,Utensils,ShoppingBag,Fuel]
const menu=pages.map((label,i)=>({id:i,label,Icon:icons[i],heading:i===PAYMENTS_PAGE?'Mis gastos':undefined}))
const savedFinanceArea=()=>{const saved=localStorage.getItem('financeArea');return isFinanceArea(saved)?saved:EXPENSES}
const savedArea=()=>{const saved=localStorage.getItem('area');return saved===TRAINING||isFinanceArea(saved)?saved:savedFinanceArea()}
const OFFLINE='No se pudo actualizar. Comprueba la conexión e inténtalo de nuevo.'
// Un menú propio no puede repetir una sección.
const takenNames=[...pages,CARD]
const defaultCategories={3:RENT,4:FOOD,[FUEL_PAGE]:FUEL}
const monthGroups=[{options:[{value:'0',label:'Todo el año'}]},{options:months.map((label,i)=>({value:String(i+1),label}))}]
const groupingGroups=[{options:[{value:NONE,label:'Sin agrupar'},{value:DAY,label:'Por día'},{value:MONTH,label:'Por mes'},{value:YEAR,label:'Por año'}]}]
const now=new Date(),current=now.getFullYear()
const pad=n=>String(n).padStart(2,'0')
const percent=(n,amount)=>amount?n/amount*100:0
const dateFor=(y,m)=>[y,pad(m),pad(Math.min(now.getDate(),new Date(y,m,0).getDate()))].join('-')

export function App(){
 const [signedOut,setSignedOut]=useState(false),[user,setUser]=useState(''),[data,setData]=useState(null),[accounts,setAccounts]=useState([]),[selectedAccount,setAccount]=useState(ALL_ACCOUNTS),[error,fail]=useState('')
 const [year,setYear]=useState(current),[m,setMonth]=useState(0),[page,setPage]=useState(0),[tab,setTab]=useState(ALL_REST),[filters,setFilters]=useState(NO_PICKS),[grouping,setGrouping]=useState(NONE),[focus,setFocus]=useState(null)
 const [area,setArea]=useState(savedArea),[menus,setMenus]=useState([]),[types,setTypes]=useState([]),[adding,setAdding]=useState(false)
 // Primero, la sesión: sin ella los datos no se pueden pedir.
 async function enter(){
  try{
   const session=await api('session')
   if(!session)return signOut()
   setUser(session.username)
  }catch{return fail(OFFLINE)}
  await load()
 }
 async function load(){
  try{
   const [expenses,accounts,menus,types]=await Promise.all([api('expenses'),api('accounts'),api('menus'),api('income-types')])
   setAccounts(accounts);setMenus(menus);setTypes(types);setData(detailCardTotals(expenses));setSignedOut(false);fail('')
  }catch(e){
   if(isSignedOut(e))return signOut()
   fail(OFFLINE)
  }
 }
 function signOut(){setData(null);setUser('');setSignedOut(true);fail('')}
 useEffect(()=>{enter()},[])
 useRefresh(()=>{if(data)enter()})
 const custom=customOptions(data??[],menus)
 const ownMenus=useCustomMenus(EXPENSE_AREA,{menus,change,page,taken:takenNames,types:menuTypes,options:custom,onOpen:(next=0)=>changePage(next)})
 if(signedOut)return <Login onAccess={enter}/>
 // Hasta saber si hay sesión no se pinta nada, y se ve ya el fondo de la entrada.
 if(!data&&!user&&!error)return null
 if(!data)return <div className="grid place-content-center min-h-screen">{error?<button className="btn" onClick={enter}>{error} Reintentar</button>:'Cargando…'}</div>
 if(area===TRAINING)return <TrainingApp {...{user}} onArea={changeArea} onLogout={logout} onSignedOut={signOut}/>
 // La cuenta elegida filtra todas las áreas de finanzas. Si se ha eliminado, se ven todas.
 const account=accounts.some(a=>a.id===selectedAccount)?selectedAccount:ALL_ACCOUNTS
 const shared={user,accounts,account,onAccount:changeAccount,onArea:changeArea,onMovement:openMovement,onLogout:logout,onSignedOut:signOut}
 const own={menus,types,change}
 if(area===ACCOUNTS)return <MenusContext value={own}><AccountsApp {...shared} {...{custom}} onCharge={openCharge} onOpen={openAccount} onChange={change} onReload={load}/></MenusContext>
 if(area===INCOMES)return <MenusContext value={own}><IncomeApp {...shared} target={focus}/></MenusContext>
 if(area===COMPARE)return <MenusContext value={own}><CompareApp {...shared} expenses={data} onGroup={openGroup}/></MenusContext>
 const inScope=inAccount(data,account),methods=methodsOf(accounts),accountMethods=inAccount(methods,account)
 // En Resto de gastos, la pestaña elegida deja una sola categoría.
 const tabs=page===REST_PAGE?restTabs(custom):[],section=tabs.some(t=>t.value&&t.value===tab)?tab:page
 const inPage=period(inScope,0,0,section),rows=period(inPage,year,m),amount=total(rows)
 const years=[...new Set([year||current,current,current+1,...data.map(e=>Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
 const yearGroups=[{options:[{value:'0',label:'Todos los años'}]},{options:years.map(y=>({value:String(y),label:String(y)}))}]
 const spendingOptions=[...baseOptions,...custom]
 // Con una sola categoría o una sola tarjeta en los filtros, lo que se añade es de ella.
 const [category,...more]=filters[CATEGORY]??[],[method]=filters[METHOD]??[]
 const draftCategory=category&&!more.length?category:isTypeSection(section)?section:defaultCategories[page]??'Otros'
 const draftMethod=methods.find(o=>o.value===method)??defaultMethod(accountMethods,draftCategory)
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
 const trend=<TypeTrend name="Gastos" format={spent} {...chart} series={categorySeries(chart.rows,menus)} onSelect={selectBar} onBack={year&&m&&chart.unit===MONTH?()=>setMonth(0):undefined}/>
 const latestMovements=<LatestMovements {...{accounts,account}} version={data} onMovement={openMovement} onSignedOut={signOut}/>
 function changeArea(value){
  const next=value===FINANCE?isFinanceArea(area)?area:savedFinanceArea():value
  if(next===TRAINING&&isFinanceArea(area))localStorage.setItem('financeArea',area)
  setArea(next);setAdding(false);setFocus(null);window.scrollTo(0,0)
  localStorage.setItem('area',next)
 }
 // La tarjeta del filtro puede ser de otra cuenta.
 function changeAccount(id){setAccount(id);setFilters(now=>({...now,[METHOD]:[]}))}
 // Abre todos los movimientos de una cuenta. Si solo paga gasolina, los enseña en su sección.
 function openAccount(target,id){
  changeAccount(id);setFilters(NO_PICKS)
  if(target===EXPENSES){
   const rows=inAccount(data,id)
   setYear(0);setMonth(0);setPage(rows.length&&rows.every(apart)?FUEL_PAGE:1)
  }
  changeArea(target)
 }
 // Abre los gastos que incluye el cobro de una tarjeta: los de su mes o, si el periodo no coincide con uno, los que hay entre sus fechas.
 function openCharge(charge){
  const {chargedFrom:from,chargedTo:to}=charge,natural=chargedMonth(charge)
  changeAccount(ALL_ACCOUNTS);setYear(+to.slice(0,4));setMonth(natural?.month??0);setPage(1);setFilters({[METHOD]:[methodValue(charge)]})
  changeArea(EXPENSES)
  if(!natural)setFocus({range:{from,to},opened:true})
 }
 // Lleva a un gasto o a un ingreso en su sección, venga de donde venga.
 function openMovement({isIncome,...movement}){
  const target=isIncome?INCOMES:EXPENSES
  if(area!==target)changeArea(target)
  if(!isIncome)openSection({...movement,category:movement.type})
  setFocus({...movement,opened:true})
 }
 // Deja abierta la sección de un gasto, sin los filtros que lo esconderían.
 function openSection(expense){
  const target=sectionOf(expense,menus)
  if(page!==target)changePage(target)
  else if(tab&&!inSection(expense,tab))setTab(ALL_REST)
  showDate(expense);setFilters(NO_PICKS)
 }
 // Los movimientos de un concepto o una categoría en un periodo del comparador, AAAA o AAAA-MM.
 function openGroup({isIncome,category,concept,period}){
  changeArea(isIncome?INCOMES:EXPENSES)
  if(!isIncome){changePage(sectionOf({category},menus));setYear(+period.slice(0,4));setMonth(+period.slice(5,7));setFilters({[CATEGORY]:[category]})}
  setFocus({concept,period,opened:true})
 }
 // Un concepto con un solo gasto lleva a él; con varios, los busca en la tabla de esta página.
 function openConcept({sample,count,label}){
  if(count===1)return openMovement(expenseMovement(sample))
  searchConcept(label)
 }
 function searchConcept(concept){setFilters(NO_PICKS);setFocus({concept,opened:true})}
 function changePage(i){setPage(i);setTab(ALL_REST);setAdding(false);setFocus(null);setFilters(NO_PICKS);window.scrollTo(0,0)}
 function changeTab(value){setTab(value);setFocus(null);setFilters(NO_PICKS)}
 function changeGrouping(value){
  setGrouping(value)
  // Agrupar por año solo tiene sentido con todos los años a la vista.
  if(value===YEAR){setYear(0);setMonth(0)}
 }
 // Pulsar un mes o un año filtra por él; volver a pulsarlo quita el filtro.
 function selectBar(key){
  if(chart.unit===DAY)return
  const selected=key===chart.selected
  if(chart.unit===YEAR)return setYear(selected?0:+key)
  setYear(+key.slice(0,4))
  setMonth(selected?0:+key.slice(5,7))
 }
 // Cambia el periodo y la cuenta elegidos solo si esconderían el gasto.
 function showDate(expense){
  if(year)setYear(+expense.date.slice(0,4))
  if(m)setMonth(month(expense))
  if(account&&expense.accountId!==account)setAccount(ALL_ACCOUNTS)
 }
 // Cambia solo los filtros que esconderían el gasto recién guardado.
 function reveal(expense){
  showDate(expense)
  if(!inSection(expense,section))setTab(ALL_REST)
  if(!inSection(expense,page))setPage(inSection(expense,FUEL_PAGE)?FUEL_PAGE:1)
  if(!matchesFilters(expense,filters))setFilters(NO_PICKS)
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
  if(body){reveal({...body,receipts:items});setFocus({id:id??created.id,date:body.date})}
 }
 async function logout(){try{await api('logout','POST');signOut()}catch{fail('No se pudo cerrar la sesión. Vuelve a intentarlo.')}}
 return <MenusContext value={own}><Layout {...{area,page,user}} pages={[...menu,...ownMenus.pages]} onAdd={ownMenus.add} onArea={changeArea} onPage={changePage} onLogout={logout}>
 <header className="flex justify-between items-center gap-3"><PageTitle note="Finanzas personales" title={ownMenus.title??titles[page]??pages[page]} onEdit={ownMenus.current&&(()=>ownMenus.edit(ownMenus.current))}/>
 <button className="primary" onClick={()=>adding?revealField(NEW_EXPENSE_FIELD):setAdding(true)}><Plus/>Añadir<span className="hidden sm:inline">gasto</span></button></header>
 {tabs.length>0&&<TypePicker label="Tipo de gasto" className="scrollable" options={tabs} value={section===page?ALL_REST:section} onChange={changeTab}/>}
 <div className="flex gap-2 items-center flex-wrap"><div className="flex items-center gap-2"><CalendarDays className="hidden sm:block text-soft"/><Select label="Año" className="w-38" value={String(year)} groups={yearGroups} onChange={y=>setYear(+y)}/><Select label="Mes" className="w-38" value={String(m)} groups={monthGroups} onChange={n=>setMonth(+n)}/></div>
 <Select label="Agrupar" className="w-36" value={grouping} groups={groupingGroups} onChange={changeGrouping}/>
 <AccountFilter {...{accounts}} value={account} onChange={changeAccount}/>
 <button className="btn" aria-label="Actualizar movimientos" title="Actualizar" onClick={load}><RefreshCw/></button></div>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 {page===1?latestMovements:<>
 <div className="summary">
 <HeroCard label="Total gastado" value={spent(amount)} note={[m?months[m-1]:year&&'Acumulado',year||dateRange(rows)||'Todos los años'].filter(Boolean).join(' · ')} className={page!==FUEL_PAGE&&summary.length%2?'':'max-xl:col-span-2'}/>
 {page===FUEL_PAGE?<FuelSummary rows={rows}/>:summary.map(({value,label,Icon,color,n,target})=><article key={value} className="panel" style={{'--tone':color}}><div className="flex items-center gap-2"><span className="symbol"><Icon/></span><span className="truncate" title={label}>{label}</span>{page===0&&<button onClick={()=>changePage(target)} className="ml-auto text-faint" aria-label={'Ver '+label}><ArrowUpRight/></button>}</div><strong>{spent(n)}</strong><div className="flex items-center gap-3"><div className="bg-line h-1.5 rounded-full grow overflow-hidden"><div className="h-full rounded-full" style={{background:color,width:percent(n,amount)+'%'}}/></div><small>{percent(n,amount).toFixed(1).replace('.',',')} %</small></div></article>)}</div>
 {latestMovements}
 {page===FUEL_PAGE?<>
  <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">{trend}<SavingsChart {...chart} onSelect={selectBar}/></div>
  <Stations rows={rows} onSelect={searchConcept}/>
 </>:<>
  <div className="grid xl:grid-cols-[1.55fr_1fr] gap-5">{trend}<AreaChart title="Acumulado" format={spent} points={points} color={VIOLET} empty="Sin gastos en este periodo."/></div>
  <Sources title="A dónde va" rows={rows} colorOf={e=>categoryOf(e,menus).color} nouns={['gasto','gastos']} format={spent} onSelect={openConcept}/>
 </>}
 </>}
 {fuel>0&&<p className="muted flex items-center gap-2"><Fuel className="shrink-0"/><span>La gasolina va aparte y no suma aquí: {spent(fuel)} en este periodo. <button className="font-semibold text-accent-deep" onClick={()=>changePage(FUEL_PAGE)}>Ver gasolina</button></span></p>}
 {page===PAYMENTS_PAGE&&<button className="btn" onClick={()=>changeArea(ACCOUNTS)}><Wallet/>Gestionar cuentas y tarjetas</button>}
 <Ledger {...{year,methods,grouping,draft,adding,focus,custom}} onAdding={setAdding} month={m} accountId={account} section={section} version={data} {...{filters}} onFilters={setFilters} onSave={save} onSignedOut={signOut} key={section}/>
 {ownMenus.dialog}
 </Layout></MenusContext>
}
