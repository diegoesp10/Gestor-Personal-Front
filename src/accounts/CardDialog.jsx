import React, {useState} from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {money} from '../finance.js'
import {CALENDAR_MONTH, cardKinds, CREDIT, DEBIT, unpaidOf} from './cards.js'
import {CycleFields} from './CycleFields.jsx'
import {AccountField, DigitsField, NameField} from './fields.jsx'

const errors = {409: 'Ya tienes una tarjeta con ese nombre.'}

/** Alta y edición de una tarjeta, siempre asociada a una cuenta. Sin `card.id` es el alta. */
export function CardDialog({card, accounts, onChange, onClose}) {
  const [kind, setKind] = useState(card.kind ?? DEBIT)
  const [name, setName] = useState(card.name ?? '')
  const [lastDigits, setLastDigits] = useState(card.lastDigits ?? '')
  const [accountId, setAccountId] = useState(card.accountId)
  const [cycle, setCycle] = useState({closingDay: card.closingDay ?? CALENDAR_MONTH.closingDay, chargeDay: card.chargeDay ?? CALENDAR_MONTH.chargeDay})

  async function save() {
    await onChange('cards' + (card.id ? '/' + card.id : ''), card.id ? 'PUT' : 'POST', {accountId, kind, name: name.trim(), lastDigits: lastDigits || null, ...(kind === CREDIT && cycle)})
    onClose()
  }

  async function remove() {
    await onChange('cards/' + card.id, 'DELETE')
    onClose()
  }

  // Sin la tarjeta, sus gastos son de la cuenta y restan ya.
  const unpaid = unpaidOf(card)

  return (
    <FormDialog title={card.id ? 'Editar tarjeta' : 'Nueva tarjeta'} saveLabel={card.id ? 'Guardar' : 'Añadir tarjeta'} errors={errors}
      onSave={save} onDelete={card.id && remove} onClose={onClose}
      confirm={<p className="muted">Se elimina «{card.name}». Sus gastos no se borran: se quedan en la cuenta, ya sin tarjeta.{unpaid > 0 && ` Los ${money(unpaid)} que faltan por cobrar se restan ahora del saldo.`}</p>}>
      <fieldset className="mt-4">
        <legend className="font-semibold text-sm mb-2">Tipo</legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(cardKinds).map(([key, {label, Icon}]) => (
            <label key={key} className="icon-option h-auto! py-3 gap-1.5 text-xs!">
              <input type="radio" name="kind" className="sr-only" checked={kind === key} onChange={() => setKind(key)}/><Icon/>{label}
            </label>
          ))}
        </div>
        <p className="muted mt-2">{cardKinds[kind].note}</p>
      </fieldset>
      {kind === CREDIT && <CycleFields {...{card, cycle}} onChange={setCycle}/>}
      <NameField value={name} onChange={setName} placeholder="Ej. Visa"/>
      <DigitsField value={lastDigits} onChange={setLastDigits}/>
      <AccountField label="Cuenta asociada" accounts={accounts} value={accountId} onChange={setAccountId}/>
      {card.id && accountId !== card.accountId && <p className="muted mt-2">Los gastos de esta tarjeta pasan también a esa cuenta. Los saldos no cambian.</p>}
      {card.kind === CREDIT && kind === DEBIT && unpaid > 0 && <p className="muted mt-2">Los {money(unpaid)} que faltan por cobrar se restan ahora del saldo.</p>}
      {card.kind === DEBIT && kind === CREDIT && <p className="muted mt-2">Lo que has pagado con ella en el periodo abierto vuelve al saldo hasta que te lo cobren.</p>}
    </FormDialog>
  )
}
