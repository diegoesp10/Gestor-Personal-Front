import React, {useState} from 'react'
import {Check, Plus, X} from 'lucide-react'
import {Select} from '../components/Select.jsx'
import {CARD_KIND, kindGroups} from './methods.js'

const errors = {409: 'Ya tienes una tarjeta o cuenta con ese nombre.'}
const DIGITS = 4

/** Alta y edición de una tarjeta o cuenta. Sin `method` es el alta y se vacía al guardar. */
export function PaymentForm({method, onSave, onCancel}) {
  const [kind, setKind] = useState(method?.kind ?? CARD_KIND)
  const [name, setName] = useState(method?.name ?? '')
  const [lastDigits, setLastDigits] = useState(method?.lastDigits ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave({kind, name: name.trim(), lastDigits})
      if (!method) {
        setName('')
        setLastDigits('')
      }
    } catch (e) {
      setError(errors[e.status] ?? e.message)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2 items-center" onKeyDown={e => e.key === 'Escape' && onCancel?.()}>
      <Select label="Tipo" className="w-32" value={kind} groups={kindGroups} onChange={setKind}/>
      <input className="field flex-1 min-w-36" aria-label="Nombre de la tarjeta o cuenta" placeholder="Nombre (Visa, Nómina…)" required maxLength={40}
        pattern=".*\S.*" autoComplete="off" autoFocus={!!method} value={name} onChange={e => setName(e.target.value)}/>
      {/* Si se pega el número completo, solo quedan las cuatro últimas cifras: el resto no sale del navegador. */}
      <input className="field w-36 tabular-nums" aria-label="Cuatro últimas cifras" placeholder="Últimas 4 cifras" required inputMode="numeric"
        pattern={`[0-9]{${DIGITS}}`} title="Las cuatro últimas cifras de la tarjeta o del IBAN" autoComplete="off" value={lastDigits}
        onChange={e => setLastDigits(e.target.value.replace(/\D/g, '').slice(-DIGITS))}/>
      {method ? <>
        <button type="button" className="icon-btn" aria-label="Cancelar" title="Cancelar (Esc)" onClick={onCancel}><X/></button>
        <button className="icon-btn bg-[#6454df]! text-white" disabled={busy} aria-label="Guardar" title="Guardar (Intro)"><Check/></button>
      </> : <button className="btn" disabled={busy}><Plus/>Añadir</button>}
      {error && <p role="alert" className="text-red-700 text-xs w-full">{error}</p>}
    </form>
  )
}
