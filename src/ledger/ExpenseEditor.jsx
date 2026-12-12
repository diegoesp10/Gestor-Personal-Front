import React, {useId, useRef, useState} from 'react'
import {Check, Plus, Trash2, X} from 'lucide-react'
import {Select} from '../components/Select.jsx'
import {categoryGroups} from '../categories.js'
import {CARD, formatCents, FULL, parseCents, sharedByDefault} from '../finance.js'
import {methodGroups, methodId, methodValue} from '../payments/methods.js'

export const NEW_EXPENSE_FIELD = 'nuevo-gasto'

/**
 * Fila editable de la tabla. Sin `entry.id` es la fila para añadir: al guardar se vacía,
 * conserva fecha, categoría, reparto y tarjeta, y vuelve al concepto para seguir metiendo gastos.
 */
export function ExpenseEditor({entry, view, methods, onSave, onCancel}) {
  const isNew = !entry.id
  const form = useId()
  const titleRef = useRef(null)
  const [title, setTitle] = useState(entry.title ?? '')
  const [description, setDescription] = useState(entry.description ?? '')
  const [date, setDate] = useState(entry.date)
  const [category, setCategory] = useState(entry.category)
  const [method, setMethod] = useState(() => methodValue(entry.paymentMethodId))
  const [shared, setShared] = useState(entry.shared)
  const [amount, setAmount] = useState(entry.cents ? formatCents(entry.cents) : '')
  const [included, setIncluded] = useState(entry.included ?? false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const canBeIncluded = category !== CARD

  function changeCategory(next) {
    setCategory(next)
    setShared(sharedByDefault(next))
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
      setIncluded(false)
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
    send({title: title.trim(), description: description.trim(), cents, date, category, shared, paymentMethodId: methodId(method), included: canBeIncluded && included})
  }

  function onKeyDown(event) {
    // Los desplegables se pintan fuera de la fila: su Escape no debe cancelar la edición.
    if (event.key === 'Escape' && onCancel && event.currentTarget.contains(event.target)) onCancel()
  }

  return (
    <tr className={'editor-row ' + (isNew ? 'is-new' : '')} onKeyDown={onKeyDown}>
      <td className="area-title">
        <input ref={titleRef} id={isNew ? NEW_EXPENSE_FIELD : undefined} form={form} className="field w-full" aria-label="Concepto"
          placeholder={isNew ? 'Añade un gasto…' : 'Concepto'} required maxLength={100} autoFocus={!isNew} autoComplete="off"
          value={title} onChange={e => setTitle(e.target.value)}/>
        <input form={form} className="field w-full mt-2" aria-label="Descripción" placeholder="Descripción (opcional)" maxLength={300} autoComplete="off"
          value={description} onChange={e => setDescription(e.target.value)}/>
        {canBeIncluded && (!isNew || title) && (
          <label className="flex gap-2 items-center mt-2 text-xs! font-medium! text-[#6a718b]">
            <input type="checkbox" className="size-4 accent-violet-600" checked={included} onChange={e => setIncluded(e.target.checked)}/>
            Ya incluido en otro gasto (no suma)
          </label>
        )}
        {error && <p role="alert" className="text-red-700 text-xs mt-2">{error}</p>}
      </td>
      <td className="area-date">
        <input form={form} type="date" className="field w-full" aria-label="Fecha" required min="1900-01-01" max="2100-12-31"
          value={date} onChange={e => setDate(e.target.value)}/>
      </td>
      <td className="area-category">
        <Select label="Categoría" value={category} onChange={changeCategory} groups={categoryGroups} className="w-full"/>
        <Select label="Tarjeta o cuenta" value={method} onChange={setMethod} groups={methodGroups(methods)} className="w-full mt-2"/>
        <label className="flex gap-2 items-center mt-2 text-xs! font-medium! text-[#6a718b]">
          <input type="checkbox" className="size-4 accent-violet-600" checked={shared} onChange={e => setShared(e.target.checked)}/>
          Compartido al 50 %
        </label>
      </td>
      <td className="area-amount">
        <div className="relative">
          <input form={form} className="field w-full pr-7! text-right tabular-nums" aria-label="Importe total en euros" required inputMode="decimal"
            pattern="\s*[0-9]{1,7}([.,][0-9]{1,2})?\s*" title="Por ejemplo, 12,50" placeholder="0,00" autoComplete="off"
            value={amount} onChange={e => setAmount(e.target.value)}/>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">€</span>
        </div>
        {view !== FULL && shared && <p className="text-xs text-[#6a718b] mt-1.5 text-right">Importe completo</p>}
      </td>
      <td className="area-actions">
        <form id={form} onSubmit={submit} className="flex items-center justify-end gap-1">
          {deleting ? <>
            <button type="button" autoFocus className="icon-btn" aria-label="No eliminar" title="No eliminar" onClick={() => setDeleting(false)}><X/></button>
            <button type="button" className="btn text-red-700 border-red-200!" disabled={busy} onClick={() => send(null)}>Eliminar</button>
          </> : isNew ? (
            <button className="primary px-3!" disabled={busy} aria-label="Añadir gasto" title="Añadir (Intro)"><Plus/><span className="md:hidden">Añadir</span></button>
          ) : <>
            <button type="button" className="icon-btn text-red-700" aria-label="Eliminar" title="Eliminar" onClick={() => setDeleting(true)}><Trash2/></button>
            <button type="button" className="icon-btn" aria-label="Cancelar" title="Cancelar (Esc)" onClick={onCancel}><X/></button>
            <button className="icon-btn bg-[#6454df]! text-white" disabled={busy} aria-label="Guardar" title="Guardar (Intro)"><Check/></button>
          </>}
        </form>
      </td>
    </tr>
  )
}
