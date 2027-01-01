import React, {useEffect, useState} from 'react'
import {Laptop, Plus, Smartphone, Trash2, X} from 'lucide-react'
import {api} from '../api.js'
import {PasswordField} from '../components/AccessCard.jsx'
import {formatDate} from '../finance.js'
import {addDevice, forget} from './passkeys.js'
import {passkeysSupported} from './webauthn.js'

const MAX_DEVICES = 10
const errors = {
  401: 'Tu sesión ha caducado. Ciérrala y vuelve a entrar.',
  409: 'No se ha podido añadir este dispositivo. Inténtalo otra vez.',
}
const dayOf = moment => formatDate(new Date(moment).toLocaleDateString('sv-SE'))
const isPhone = name => /iPhone|iPad|Móvil/.test(name)

/** Los dispositivos que entran sin contraseña: se añade el que se está usando y se quita cualquiera. */
export function PasskeyList() {
  const [devices, setDevices] = useState(null)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(errors[e.status] ?? e.message)
    }
    setBusy(false)
  }

  useEffect(() => { run(async () => setDevices(await api('passkeys'))) }, [])

  function add(event) {
    event.preventDefault()
    const {password} = Object.fromEntries(new FormData(event.target))
    run(async () => {
      const device = await addDevice(password)
      setDevices([device, ...devices])
      setAdding(false)
    })
  }

  const remove = id => run(async () => {
    await api('passkeys/' + id, 'DELETE')
    const rest = devices.filter(d => d.id !== id)
    if (!rest.length) forget()
    setDevices(rest)
    setRemoving(null)
  })

  return <>
    {devices?.length > 0 && <ul className="mt-3 grid gap-1">
      {devices.map(({id, name, createdAt, lastUsedAt}) => {
        const Icon = isPhone(name) ? Smartphone : Laptop
        return (
          <li key={id} className="flex items-center gap-3 py-1.5">
            <span className="symbol" style={{'--tone': 'var(--color-accent)'}}><Icon/></span>
            <span className="min-w-0 grow">
              <b className="block font-semibold truncate">{name}</b>
              <span className="muted">{lastUsedAt ? `Usado el ${dayOf(lastUsedAt)}` : `Añadido el ${dayOf(createdAt)}`}</span>
            </span>
            {removing === id ? <>
              <button type="button" autoFocus className="icon-btn" aria-label="No quitar" title="No quitar" onClick={() => setRemoving(null)}><X/></button>
              <button type="button" className="btn text-red-700!" disabled={busy} onClick={() => remove(id)}>Quitar</button>
            </> : <button type="button" className="icon-btn text-red-700" aria-label={`Quitar «${name}»`} title="Quitar" onClick={() => setRemoving(id)}><Trash2/></button>}
          </li>
        )
      })}
    </ul>}
    {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
    {!passkeysSupported() ? <p className="muted mt-3">Este navegador no lo permite en esta dirección.</p>
      : adding ? <form className="mt-4 grid gap-3" onSubmit={add}>
        <PasswordField label="Tu contraseña" name="password" autoFocus autoComplete="current-password"/>
        <p className="muted">Hace falta porque quien use este dispositivo entrará sin ella.</p>
        <div className="flex gap-2 justify-end">
          <button type="button" className="btn" disabled={busy} onClick={() => { setAdding(false); setError('') }}>Cancelar</button>
          <button className="primary" disabled={busy}>Continuar</button>
        </div>
      </form>
      : devices && devices.length < MAX_DEVICES && <button type="button" className="ticket-picker py-3.5! flex-row! justify-center font-semibold" onClick={() => { setAdding(true); setError('') }}><Plus/>Añadir este dispositivo</button>}
  </>
}
