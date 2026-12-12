import React, {useState} from 'react'
import {Eye, EyeOff, LockKeyhole, UserPlus} from 'lucide-react'
import {api} from '../api.js'
import {Brand} from './Brand.jsx'

const MIN_PASSWORD = 12

const modes = {
  login: {
    title: 'Tu espacio personal', text: 'Entra con tu usuario y contraseña.', action: 'Entrar', Icon: LockKeyhole,
    errors: {401: 'Usuario o contraseña incorrectos.'},
  },
  setup: {
    title: 'Crea tu usuario', text: 'Es la primera vez que abres GestorPersonal. Este será tu acceso.', action: 'Crear usuario', Icon: UserPlus,
    errors: {409: 'Ya existe un usuario. Recarga la página para entrar.'},
  },
}

/** Pantalla de acceso. `mode` es "login", o "setup" mientras no exista ningún usuario. */
export function Access({mode, onAccess}) {
  const {title, text, action, Icon, errors} = modes[mode]
  const creating = mode === 'setup'
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const {username, password, repeat} = Object.fromEntries(new FormData(event.target))
    if (creating && password !== repeat) return setError('Las contraseñas no coinciden.')
    setBusy(true)
    setError('')
    try {
      await api(mode, 'POST', {username, password})
      await onAccess()
    } catch (e) {
      setError(errors[e.status] ?? e.message)
      setBusy(false)
    }
  }

  const passwordProps = {
    type: visible ? 'text' : 'password',
    className: 'field',
    required: true,
    minLength: creating ? MIN_PASSWORD : undefined,
    maxLength: 128,
    autoComplete: creating ? 'new-password' : 'current-password',
  }

  return (
    <div className="min-h-dvh bg-[#191c35] text-white grid place-items-center p-5">
      <div className="max-w-sm w-full">
        <Brand/>
        <form className="panel mt-8 text-slate-900 p-7 grid gap-4" onSubmit={submit}>
          <div>
            <h1 className="text-2xl font-bold mb-1">{title}</h1>
            <p className="muted">{text}</p>
          </div>
          <label>Usuario
            <input name="username" className="field" required autoFocus minLength={creating ? 3 : undefined} maxLength={50}
              autoComplete="username" autoCapitalize="none" spellCheck={false}/>
          </label>
          <div className="relative">
            <label>Contraseña<input name="password" {...passwordProps}/></label>
            <button type="button" className="absolute right-3 bottom-3" onClick={() => setVisible(!visible)}
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{visible ? <EyeOff/> : <Eye/>}</button>
          </div>
          {creating && <>
            <label>Repite la contraseña<input name="repeat" {...passwordProps}/></label>
            <p className="muted">Mínimo {MIN_PASSWORD} caracteres.</p>
          </>}
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button className="primary w-full" disabled={busy}><Icon/>{action}</button>
        </form>
      </div>
    </div>
  )
}
