import React, {useEffect, useId, useRef} from 'react'
import {LogOut, X} from 'lucide-react'
import {PasskeyList} from '../passkeys/PasskeyList.jsx'
import {method} from '../passkeys/passkeys.js'

/** Las iniciales del usuario, sobre un círculo. */
export function Avatar({user}) {
  return <span className="size-9 lg:size-10 shrink-0 rounded-full bg-mint text-night grid place-items-center text-sm font-semibold">{user.slice(0, 2).toUpperCase()}</span>
}

/** La cuenta del usuario: los dispositivos con los que entra sin contraseña y el cierre de la sesión. */
export function ProfileDialog({user, onLogout, onClose}) {
  const dialog = useRef(null)
  const heading = useId()
  useEffect(() => { dialog.current.showModal() }, [])

  return (
    <dialog ref={dialog} aria-labelledby={heading} className="ticket-dialog" onClose={onClose}>
      <div className="flex items-center gap-3">
        <Avatar user={user}/>
        <div className="grow min-w-0"><h2 id={heading}>Tu cuenta</h2><p className="muted truncate">{user}</p></div>
        <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Cerrar"><X/></button>
      </div>
      <h3 className="filter-label mt-5">Entrar con {method()}</h3>
      <p className="muted">Estos dispositivos entran sin escribir la contraseña. Tu cara y tu huella no salen de ellos.</p>
      <PasskeyList/>
      <button type="button" className="btn w-full mt-5" onClick={onLogout}><LogOut/>Cerrar sesión</button>
    </dialog>
  )
}
