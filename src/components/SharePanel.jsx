import React from 'react'
import {User, Users} from 'lucide-react'
import {OWN, SHARED} from '../filters.js'
import {money, split} from '../finance.js'

function Part({label, value, strong}) {
  return (
    <div className="flex justify-between gap-3 text-[13px]">
      <span className="text-[#6a718b]">{label}</span>
      <span className={'tabular-nums whitespace-nowrap ' + (strong ? 'font-semibold' : '')}>{money(value)}</span>
    </div>
  )
}

function Block({Icon, color, title, amount, children, onClick}) {
  return (
    <button className="text-left grid gap-3 content-start rounded-2xl border border-[#edf0f7] p-4 hover:bg-violet-50/50" onClick={onClick}>
      <span className="flex items-center gap-2 font-medium">
        <span className="symbol" style={{background: color + '20', color}}><Icon/></span>{title}
        <strong className="ml-auto text-lg font-semibold tabular-nums whitespace-nowrap">{money(amount)}</strong>
      </span>
      <span className="grid gap-1.5">{children}</span>
    </button>
  )
}

/** Gastos del usuario frente a los compartidos al 50 %. Siempre con los importes completos, sea cual sea la vista. */
export function SharePanel({rows, onFilter}) {
  const {own, shared, mine, partner} = split(rows)
  return (
    <section className="panel p-5 sm:p-6" aria-label="Míos y compartidos">
      <h2>Míos y compartidos</h2>
      <div className="grid md:grid-cols-2 gap-3 sm:gap-4 mt-4">
        <Block Icon={User} color="#6454df" title="Míos" amount={own} onClick={() => onFilter(OWN)}>
          <Part label="Mi parte, 100 %" value={own}/>
          <Part label="Pareja" value={0}/>
        </Block>
        <Block Icon={Users} color="#0f9f8f" title="Compartidos" amount={shared} onClick={() => onFilter(SHARED)}>
          <Part label="Mi parte, 50 %" value={mine}/>
          <Part label="Pareja, 50 %" value={partner}/>
        </Block>
      </div>
      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-1.5 mt-4 px-1">
        <Part label="En total me toca a mí" value={own + mine} strong/>
        <Part label="En total le toca a mi pareja" value={partner} strong/>
      </div>
    </section>
  )
}
