import React, {useState} from 'react'
import {Eye, EyeOff} from 'lucide-react'
import {Brand} from './Brand.jsx'

/** Marco de las pantallas de acceso. `onSubmit` recibe los campos; si lanza un error, muestra `errors[status]` o su mensaje. `footer` va debajo de la tarjeta. */
export function AccessCard({title, text, action, Icon, errors = {}, onSubmit, footer, children}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.target))
    setBusy(true)
    setError('')
    try {
      await onSubmit(fields)
    } catch (e) {
      setError(errors[e.status] ?? e.message)
      setBusy(false)
    }
  }

  return (
    <div className="access text-white grid place-items-center p-5">
      <div className="max-w-sm w-full">
        <Brand/>
        <form className="panel mt-8 text-ink p-7 grid gap-4" onSubmit={submit}>
          <div>
            <h1 className="mb-1">{title}</h1>
            <p className="muted">{text}</p>
          </div>
          {children}
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button className="primary w-full" disabled={busy}><Icon/>{action}</button>
        </form>
        {footer}
      </div>
    </div>
  )
}

/** Botón discreto para debajo de la tarjeta, sobre el fondo oscuro. */
export function AccessLink({onClick, children}) {
  return (
    <div className="mt-5 text-center">
      <button type="button" className="inline-flex items-center gap-2 min-h-10 px-4 rounded-full text-[13px] font-semibold text-mint hover:bg-white/8" onClick={onClick}>{children}</button>
    </div>
  )
}

/** Aviso para debajo de la tarjeta, sobre el fondo oscuro. */
export const AccessNote = ({children}) => <p className="mt-5 px-4 text-center text-[13px] text-night-soft">{children}</p>

export function PasswordField({label, ...props}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <label>{label}<input type={visible ? 'text' : 'password'} className="field" required maxLength={128} {...props}/></label>
      <button type="button" className="absolute right-3 bottom-3" onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Ocultar' : 'Mostrar'}>{visible ? <EyeOff/> : <Eye/>}</button>
    </div>
  )
}

export function UsernameField(props) {
  return (
    <label>Usuario
      <input name="username" className="field" required autoFocus maxLength={50} autoComplete="username" autoCapitalize="none" spellCheck={false} {...props}/>
    </label>
  )
}
