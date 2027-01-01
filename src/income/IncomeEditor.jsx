import React, {useId, useRef, useState} from 'react'
import {accountGroups, incomeAccounts} from '../accounts/accounts.js'
import {AmountField} from '../components/AmountField.jsx'
import {EditorActions} from '../components/EditorActions.jsx'
import {Select} from '../components/Select.jsx'
import {centsToInput, parseCents} from '../finance.js'
import {kindGroups, NEW_KIND} from './kinds.js'

export const NEW_INCOME_FIELD = 'nuevo-ingreso'

/** Fila editable de un ingreso. Sin `entry.id` es la fila para añadir: al guardar se vacía y conserva fecha y tipo. `custom` son los tipos propios, `onNewKind(alElegir)` crea otro y `accountFor` dice en qué cuenta suele entrar un tipo. */
export function IncomeEditor({entry, custom, accounts, accountFor, onNewKind, onSave, onCancel}) {
  const isNew = !entry.id
  const form = useId()
  const titleRef = useRef(null)
  const [title, setTitle] = useState(entry.title ?? '')
  const [description, setDescription] = useState(entry.description ?? '')
  const [date, setDate] = useState(entry.date)
  const [kind, setKind] = useState(entry.kind)
  const [accountId, setAccountId] = useState(entry.accountId)
  const [amount, setAmount] = useState(entry.cents ? centsToInput(entry.cents) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function changeKind(next) {
    setKind(next)
    // Respeta la cuenta si ya se ha cambiado a mano.
    if (isNew && accountId === accountFor(kind)) setAccountId(accountFor(next))
  }

  async function send(body) {
    setBusy(true)
    setError('')
    try {
      await onSave(entry.id, body)
      if (!isNew) return
      setTitle('')
      setDescription('')
      setAmount('')
      titleRef.current?.focus()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  function submit(event) {
    event.preventDefault()
    if (busy) return
    const cents = parseCents(amount)
    if (!title.trim() || !cents) return setError('Escribe un concepto y un importe mayor que cero.')
    send({title: title.trim(), description: description.trim(), date, kind, accountId, cents})
  }

  function onKeyDown(event) {
    // El desplegable se pinta fuera de la fila: su Escape no debe cancelar la edición.
    if (!busy && event.key === 'Escape' && onCancel && event.currentTarget.contains(event.target)) onCancel()
  }

  return (
    <tr className={'editor-row ' + (isNew ? 'is-new' : '')} onKeyDown={onKeyDown}>
      <td className="area-title">
        <input ref={titleRef} id={isNew ? NEW_INCOME_FIELD : undefined} form={form} className="field w-full" aria-label="Concepto"
          placeholder={isNew ? 'Añade un ingreso…' : 'Concepto'} required maxLength={100} autoFocus={!isNew} autoComplete="off"
          value={title} onChange={e => setTitle(e.target.value)}/>
        <input form={form} className="field w-full mt-2" aria-label="Descripción" placeholder="Descripción (opcional)" maxLength={300} autoComplete="off"
          value={description} onChange={e => setDescription(e.target.value)}/>
        {error && <p role="alert" className="text-red-700 text-xs mt-2">{error}</p>}
      </td>
      <td className="area-date">
        <input form={form} type="date" className="field w-full" aria-label="Fecha" required min="1900-01-01" max="2100-12-31"
          value={date} onChange={e => setDate(e.target.value)}/>
      </td>
      <td className="area-category">
        <Select label="Tipo de ingreso" value={kind} onChange={next => next === NEW_KIND ? onNewKind(changeKind) : changeKind(next)} groups={kindGroups(custom)} className="w-full"/>
        <Select label="Cuenta en la que entra" value={String(accountId)} onChange={id => setAccountId(Number(id))} groups={accountGroups(incomeAccounts(accounts))} className="w-full mt-2"/>
      </td>
      <td className="area-amount"><AmountField form={form} label="Importe neto en euros" value={amount} onChange={setAmount}/></td>
      <td className="area-actions">
        <EditorActions id={form} addLabel="Añadir ingreso" {...{isNew, busy, onCancel}} onSubmit={submit} onDelete={() => send(null)}/>
      </td>
    </tr>
  )
}
