import React, {useEffect, useRef, useState} from 'react'
import {LogOut, Plus} from 'lucide-react'
import {AreaSwitch, TRAINING} from './AreaSwitch.jsx'
import {Brand} from './Brand.jsx'
import {MoreMenu} from './MoreMenu.jsx'
import {Avatar, ProfileDialog} from './ProfileDialog.jsx'
import {SpaceSwitch} from './SpaceSwitch.jsx'

/** Entradas que se ven en la barra inferior del móvil. Las demás van en «Más». */
const BAR_SIZE = 5

/**
 * Marco común de las áreas: cuentas, gastos, ingresos, comparador y entrenamientos. `pages` son las entradas del menú de la actual:
 * [{id, label, Icon, heading?}], donde `heading` es el rótulo que las precede en escritorio. Con `onAdd` se pueden crear más, y `addLabel` dice qué se crea.
 */
export function Layout({area, onArea, pages, page, onPage, onAdd, addLabel = 'menú', user, onLogout, children}) {
  const nav = useRef(null)
  const [profile, setProfile] = useState(false)
  const rest = pages.slice(BAR_SIZE)
  // Si el menú de escritorio no cabe entero, deja a la vista la entrada abierta.
  useEffect(() => { nav.current.querySelector('[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'}) }, [page])

  return (
    <div className="lg:pl-66">
      <aside>
        <div className="flex justify-between items-center gap-3 lg:flex-col lg:items-stretch lg:gap-6 lg:mb-7">
          <Brand/>
          <div className="flex items-center gap-4"><SpaceSwitch area={area} onChange={onArea}/><button className="lg:hidden rounded-full" aria-label="Tu cuenta" aria-haspopup="dialog" onClick={() => setProfile(true)}><Avatar user={user}/></button></div>
        </div>
        <nav ref={nav}>
          {pages.map(({id, label, Icon, heading}, i) => (
            <React.Fragment key={id}>
              {heading && <div className="hidden lg:block uppercase tracking-[.15em] text-[10px] font-semibold text-night-soft ml-4 mt-9 mb-3">{heading}</div>}
              <button className={i < BAR_SIZE ? undefined : 'max-lg:hidden'} aria-current={page === id ? 'page' : undefined} onClick={() => onPage(id)}><Icon/><span className="max-w-full truncate">{label}</span></button>
            </React.Fragment>
          ))}
          {onAdd && <button className="nav-add" aria-haspopup="dialog" onClick={onAdd}><Plus/>Crear {addLabel}</button>}
          {(rest.length > 0 || onAdd) && <MoreMenu pages={rest} {...{page, onPage, onAdd, addLabel}}/>}
        </nav>
        <div className="hidden lg:flex items-center mt-auto rounded-2xl bg-white/8">
          <button className="grow min-w-0 flex items-center gap-3 p-3 rounded-2xl text-left hover:bg-white/8" aria-haspopup="dialog" onClick={() => setProfile(true)}>
            <Avatar user={user}/>
            <span className="min-w-0"><span className="block truncate">{user}</span><span className="block text-xs text-night-soft mt-0.5">Tu cuenta</span></span>
          </button>
          <button className="p-3" title="Cerrar sesión" onClick={onLogout}><LogOut/></button>
        </div>
      </aside>
      <main className="mx-auto max-w-[1500px] px-4 sm:px-7 xl:px-10 pt-6 lg:pt-9 pb-44 lg:pb-28 space-y-5">{children}</main>
      {area !== TRAINING && <AreaSwitch area={area} onChange={onArea}/>}
      {profile && <ProfileDialog {...{user, onLogout}} onClose={() => setProfile(false)}/>}
    </div>
  )
}
