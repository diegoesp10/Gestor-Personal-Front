import React, {useState} from 'react'
import {AmountField} from '../components/AmountField.jsx'
import {FormDialog} from '../components/FormDialog.jsx'
import {centsToInput, parseCents} from '../finance.js'
import {AccountField} from './fields.jsx'
import {transferAccounts, transferPayload} from './transfers.js'

const today = () => new Date().toLocaleDateString('sv')

/** Pasa dinero de una cuenta propia a otra. Sin `transfer.id` es el alta. */
export function TransferDialog({transfer, accounts, onChange, onClose}) {
  const [from, setFrom] = useState(transfer.from)
  const [to, setTo] = useState(transfer.to)
  const [amount, setAmount] = useState(transfer.cents ? centsToInput(transfer.cents) : '')
  const [date, setDate] = useState(transfer.date ?? today())
  const [description, setDescription] = useState(transfer.description ?? '')
  const options = transferAccounts(accounts)

  async function save() {
    if (from === to) throw new Error('Elige dos cuentas distintas.')
    const cents = parseCents(amount)
    if (!cents) throw new Error('Escribe un importe mayor que cero.')
    await onChange('transfers' + (transfer.id ? '/' + transfer.id : ''), transfer.id ? 'PUT' : 'POST', transferPayload({date, cents, description, from, to}))
    onClose()
  }

  async function remove() {
    await onChange('transfers/' + transfer.id, 'DELETE')
    onClose()
  }

  return (
    <FormDialog title={transfer.id ? 'Editar transferencia' : 'Pasar dinero'} saveLabel={transfer.id ? 'Guardar' : 'Añadir'}
      onSave={save} onDelete={transfer.id && remove} onClose={onClose}
      confirm={<p className="muted">Se elimina la transferencia y los saldos vuelven a como estaban sin ella.</p>}>
      <p className="muted mt-2">Entre tus cuentas. Cambia los saldos, pero no cuenta como ingreso ni gasto.</p>
      <AccountField label="Sale de" accounts={options} value={from} onChange={setFrom}/>
      <AccountField label="Llega a" accounts={options} value={to} onChange={setTo}/>
      <div className="grid grid-cols-2 gap-3 mt-4">
        <label className="min-w-0">Importe<AmountField label="Importe" value={amount} onChange={setAmount}/></label>
        <label className="min-w-0">Fecha<input className="field w-full" type="date" required min="1900-01-01" max="2100-12-31" value={date} onChange={e => setDate(e.target.value)}/></label>
      </div>
      <label className="block mt-4">Descripción <span className="muted font-normal">(opcional)</span>
        <input className="field" placeholder="Ej. Para los recibos" maxLength={300} autoComplete="off" value={description} onChange={e => setDescription(e.target.value)}/>
      </label>
    </FormDialog>
  )
}
