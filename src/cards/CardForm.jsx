import React, {useState} from 'react'
import {Check, Plus, X} from 'lucide-react'

const errors = {409: 'Ya tienes una tarjeta con ese nombre.'}
const DIGITS = 4

/** Alta y edición de una tarjeta. Sin `card` es el alta y se vacía al guardar. */
export function CardForm({card, onSave, onCancel}) {
  const [name, setName] = useState(card?.name ?? '')
  const [lastDigits, setLastDigits] = useState(card?.lastDigits ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave({name: name.trim(), lastDigits})
      if (!card) {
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
      <input className="field flex-1 min-w-36" aria-label="Nombre de la tarjeta" placeholder="Nombre (Visa…)" required maxLength={40}
        pattern=".*\S.*" autoComplete="off" autoFocus={!!card} value={name} onChange={e => setName(e.target.value)}/>
      {/* Si se pega el número completo, solo quedan las cuatro últimas cifras: el resto no sale del navegador. */}
      <input className="field w-36 tabular-nums" aria-label="Cuatro últimas cifras" placeholder="Últimas 4 cifras" required inputMode="numeric"
        pattern={`[0-9]{${DIGITS}}`} title="Las cuatro últimas cifras de la tarjeta" autoComplete="off" value={lastDigits}
        onChange={e => setLastDigits(e.target.value.replace(/\D/g, '').slice(-DIGITS))}/>
      {card ? <>
        <button type="button" className="icon-btn" aria-label="Cancelar" title="Cancelar (Esc)" onClick={onCancel}><X/></button>
        <button className="icon-btn bg-[#6454df]! text-white" disabled={busy} aria-label="Guardar" title="Guardar (Intro)"><Check/></button>
      </> : <button className="btn" disabled={busy}><Plus/>Añadir tarjeta</button>}
      {error && <p role="alert" className="text-red-700 text-xs w-full">{error}</p>}
    </form>
  )
}
