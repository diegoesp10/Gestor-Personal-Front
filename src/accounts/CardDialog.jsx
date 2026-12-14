import React, {useState} from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {AccountField, DigitsField, NameField} from './fields.jsx'

const errors = {409: 'Ya tienes una tarjeta con ese nombre.'}

/** Alta y edición de una tarjeta, siempre asociada a una cuenta. Sin `card.id` es el alta. */
export function CardDialog({card, accounts, onChange, onClose}) {
  const [name, setName] = useState(card.name ?? '')
  const [lastDigits, setLastDigits] = useState(card.lastDigits ?? '')
  const [accountId, setAccountId] = useState(card.accountId)

  async function save() {
    await onChange('cards' + (card.id ? '/' + card.id : ''), card.id ? 'PUT' : 'POST', {accountId, name: name.trim(), lastDigits: lastDigits || null})
    onClose()
  }

  async function remove() {
    await onChange('cards/' + card.id, 'DELETE')
    onClose()
  }

  return (
    <FormDialog title={card.id ? 'Editar tarjeta' : 'Nueva tarjeta'} saveLabel={card.id ? 'Guardar' : 'Añadir tarjeta'} errors={errors}
      onSave={save} onDelete={card.id && remove} onClose={onClose}
      confirm={<p className="muted">Se elimina «{card.name}». Sus gastos no se borran: se quedan en la cuenta, ya sin tarjeta.</p>}>
      <NameField value={name} onChange={setName} placeholder="Ej. Visa"/>
      <DigitsField value={lastDigits} onChange={setLastDigits}/>
      <AccountField label="Cuenta asociada" accounts={accounts} value={accountId} onChange={setAccountId}/>
      {card.id && accountId !== card.accountId && <p className="muted mt-2">Los gastos de esta tarjeta pasan también a esa cuenta. Los saldos no cambian.</p>}
    </FormDialog>
  )
}
