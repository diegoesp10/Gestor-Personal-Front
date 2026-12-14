import React, {useEffect, useRef, useState} from 'react'
import {Menu, Plus} from 'lucide-react'

/** Botón «Más» de la barra inferior del móvil: despliega las entradas que no caben en ella y, al final, la de crear. */
export function MoreMenu({pages, page, onPage, onAdd, addLabel}) {
  const root = useRef(null)
  const toggle = useRef(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = event => { if (!root.current.contains(event.target)) setOpen(false) }
    const onKeyDown = event => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function choose(action) {
    setOpen(false)
    action()
  }

  return (
    <div ref={root} className="nav-more">
      <button ref={toggle} aria-expanded={open} aria-current={pages.some(p => p.id === page) ? 'true' : undefined} onClick={() => setOpen(!open)}><Menu/>Más</button>
      {open && <div className="nav-flyout">
        {pages.map(({id, label, Icon}) => (
          <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => choose(() => onPage(id))}><Icon/><span className="truncate">{label}</span></button>
        ))}
        {onAdd && <button className="text-mint" aria-haspopup="dialog" onClick={() => choose(onAdd)}><Plus/>Crear {addLabel}</button>}
      </div>}
    </div>
  )
}
