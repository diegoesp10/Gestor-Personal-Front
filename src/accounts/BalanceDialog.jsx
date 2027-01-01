import React, {useState} from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {centsToInput, parseCents} from '../finance.js'
import {isCredit} from './cards.js'
import {BalanceField} from './fields.jsx'

/** Pone el dinero que hay de verdad en una cuenta. Desde ahí, cada movimiento nuevo lo suma o lo resta. */
export function BalanceDialog({account, onChange, onClose}) {
  const [balance, setBalance] = useState(account.balanceCents === null ? '' : centsToInput(account.balanceCents))

  async function save() {
    await onChange(`accounts/${account.id}/balance`, 'PUT', {cents: parseCents(balance)})
    onClose()
  }

  return (
    <FormDialog title={'Saldo de ' + account.name} onSave={save} onClose={onClose}>
      <p className="muted mt-2">Escribe lo que hay ahora mismo. Lo que ya tienes apuntado no lo cambia; lo que apuntes después sumará o restará.</p>
      {account.cards.some(isCredit) && <p className="muted mt-2">No quites lo que llevas gastado con la tarjeta de crédito: se descontará solo cuando te lo cobren.</p>}
      <BalanceField label="Cuánto hay ahora, en euros" required value={balance} onChange={setBalance}/>
    </FormDialog>
  )
}
