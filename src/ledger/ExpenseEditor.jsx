import React, {useId, useRef, useState} from 'react'
import {Users} from 'lucide-react'
import {inAccount} from '../accounts/accounts.js'
import {defaultMethod, methodGroups, methodValue} from '../accounts/methods.js'
import {AmountField} from '../components/AmountField.jsx'
import {CheckButton} from '../components/CheckButton.jsx'
import {EditorActions} from '../components/EditorActions.jsx'
import {Select} from '../components/Select.jsx'
import {groupsWithCustom, NEW_CATEGORY, newCategory} from '../categories.js'
import {Receipts} from './Receipts.jsx'
import {apart, CARD, centsToInput, parseCents} from '../finance.js'

export const NEW_EXPENSE_FIELD = 'nuevo-gasto'

/**
 * Fila editable de la tabla. Sin `entry.id` es la fila para añadir: al guardar se vacía,
 * conserva fecha, categoría y tarjeta, desmarca lo compartido y vuelve al concepto para seguir metiendo gastos.
 * Con `accountId`, la cuenta abierta, propone pagar con ella.
 */
export function ExpenseEditor({entry, methods, accountId: openAccount, custom, onSave, onCancel}) {
  const isNew = !entry.id
  const form = useId()
  const titleRef = useRef(null)
  const [title, setTitle] = useState(entry.title ?? '')
  const [description, setDescription] = useState(entry.description ?? '')
  const [date, setDate] = useState(entry.date)
  const [category, setCategory] = useState(entry.category)
  const [customName, setCustomName] = useState('')
  const [receipts, setReceipts] = useState(entry.receipts ?? [])
  const [method, setMethod] = useState(() => methodValue(entry))
  const [shared, setShared] = useState(entry.shared ?? false)
  const [amount, setAmount] = useState(entry.cents ? centsToInput(entry.cents) : '')
  // Sin elegir nada, lo pagado con crédito forma parte de su total mensual. Con débito no hay total: se cobra al momento.
  const [chosenIncluded, setIncluded] = useState(entry.included)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const {accountId, cardId, isCredit} = methods.find(m => m.value === method)
  const canBeIncluded = category !== CARD && !apart({category}) && !!isCredit
  const included = chosenIncluded ?? true
  const usualMethod = name => defaultMethod(inAccount(methods, openAccount), name)

  function changeCategory(next) {
    setCategory(next)
    // Respeta la tarjeta o cuenta si ya se ha cambiado a mano.
    if (isNew && method === usualMethod(category).value) setMethod(usualMethod(next).value)
  }

  async function send(body) {
    setBusy(true)
    setError('')
    try {
      await onSave(entry.id, body, receipts)
      if (!isNew) return
      setReceipts([])
      setCategory(body.category)
      setCustomName('')
      setTitle('')
      setDescription('')
      setAmount('')
      setIncluded(undefined)
      setShared(false)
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
    const selected = category === NEW_CATEGORY ? newCategory(customName, custom) : category
    if (!selected) return setError('Escribe una categoría nueva o elige una de las que ya existen.')
    send({title: title.trim(), description: description.trim(), cents, date, category: selected, shared, accountId, cardId, included: canBeIncluded && included})
  }

  function onKeyDown(event) {
    // Los desplegables se pintan fuera de la fila: su Escape no debe cancelar la edición.
    if (!busy && event.key === 'Escape' && onCancel && event.currentTarget.contains(event.target)) onCancel()
  }

  return (
    <tr className={'editor-row ' + (isNew ? 'is-new' : '')} onKeyDown={onKeyDown}>
      <td className="area-title">
        <input ref={titleRef} id={isNew ? NEW_EXPENSE_FIELD : undefined} form={form} className="field w-full" aria-label="Concepto"
          placeholder={isNew ? 'Añade un gasto…' : 'Concepto'} required maxLength={100} autoFocus={!isNew} autoComplete="off"
          value={title} onChange={e => setTitle(e.target.value)}/>
        <input form={form} className="field w-full mt-2" aria-label="Descripción" placeholder="Descripción (opcional)" maxLength={300} autoComplete="off"
          value={description} onChange={e => setDescription(e.target.value)}/>
        <Receipts entry={{...entry, title}} items={receipts} onChange={setReceipts} disabled={busy}/>
        {canBeIncluded && (!isNew || title) && (
          <label className="flex gap-2 items-center mt-2 text-xs! font-medium! text-soft">
            <input type="checkbox" className="size-4 accent-accent" checked={included} onChange={e => setIncluded(e.target.checked)}/>
            Forma parte del total mensual de la tarjeta
          </label>
        )}
        {error && <p role="alert" className="text-red-700 text-xs mt-2">{error}</p>}
      </td>
      <td className="area-date">
        <input form={form} type="date" className="field w-full" aria-label="Fecha" required min="1900-01-01" max="2100-12-31"
          value={date} onChange={e => setDate(e.target.value)}/>
      </td>
      <td className="area-category">
        <Select label="Categoría" value={category} onChange={changeCategory} groups={groupsWithCustom(custom)} className="w-full"/>
        {category === NEW_CATEGORY && <input form={form} className="field mt-2 w-full" aria-label="Nombre de la categoría"
          placeholder="Ej. Peajes" value={customName} maxLength={33} required onChange={e => setCustomName(e.target.value)}/>}
        <Select label="Tarjeta o cuenta" value={method} onChange={setMethod} groups={methodGroups(methods)} className="w-full mt-2"/>
        <CheckButton label="Compartido" Icon={Users} checked={shared} onChange={setShared}/>
      </td>
      <td className="area-amount">
        <AmountField form={form} label="Importe total en euros" value={amount} onChange={setAmount}/>
      </td>
      <td className="area-actions">
        <EditorActions id={form} addLabel="Añadir gasto" {...{isNew, busy, onCancel}} onSubmit={submit} onDelete={() => send(null)}/>
      </td>
    </tr>
  )
}
