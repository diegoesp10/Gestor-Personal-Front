import React, {useState} from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {parseCents} from '../finance.js'
import {accountKinds, BANK, hasBalance} from './accounts.js'
import {AccountField, BalanceField, DigitsField, NameField} from './fields.jsx'

const errors = {409: 'Ya tienes una cuenta con ese nombre.'}

/** Alta y edición de una cuenta. Sin `account.id` es el alta, y ahí también se puede decir cuánto hay. `onChange` guarda en la API y recarga. */
export function AccountDialog({account, accounts, onChange, onClose}) {
  const others = accounts.filter(a => a.id !== account.id)
  const inUse = !!account.id && account.incomes + account.expenses + account.transfersIn + account.transfersOut + account.cards.length > 0
  const [kind, setKind] = useState(account.kind ?? BANK)
  const [name, setName] = useState(account.name ?? '')
  const [lastDigits, setLastDigits] = useState(account.lastDigits ?? '')
  const [balance, setBalance] = useState('')
  const [moveTo, setMoveTo] = useState(others[0]?.id)
  // Si la cuenta se crea pero falla el saldo, al reintentar no se crea otra vez.
  const [created, setCreated] = useState(null)

  async function save() {
    const id = account.id ?? created
    const body = {kind, name: name.trim(), lastDigits: kind === BANK && lastDigits ? lastDigits : null}
    const result = await onChange('accounts' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', body)
    if (!id) setCreated(result.id)
    if (!account.id && hasBalance({kind}) && balance.trim()) await onChange(`accounts/${id ?? result.id}/balance`, 'PUT', {cents: parseCents(balance)})
    onClose()
  }

  async function remove() {
    if (inUse && !moveTo) throw new Error('Crea antes otra cuenta a la que pasar sus movimientos.')
    await onChange(`accounts/${account.id}${inUse ? '?moveTo=' + moveTo : ''}`, 'DELETE')
    onClose()
  }

  return (
    <FormDialog title={account.id ? 'Editar cuenta' : 'Nueva cuenta'} saveLabel={account.id ? 'Guardar' : 'Crear cuenta'} errors={errors}
      onSave={save} onDelete={account.id && remove} onClose={onClose}
      confirm={!inUse ? <p className="muted">Se elimina «{account.name}». No tiene movimientos ni tarjetas.</p>
        : others.length ? <>
          <p className="muted">Se elimina «{account.name}». Sus movimientos, sus tarjetas y su saldo pasan a otra cuenta.</p>
          <AccountField label="Pasarlos a" accounts={others} value={moveTo} onChange={setMoveTo}/>
        </> : <p className="muted">Tiene movimientos o tarjetas. Crea antes otra cuenta para pasarlos.</p>}>
      <fieldset className="mt-4">
        <legend className="font-semibold text-sm mb-2">Tipo</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(accountKinds).map(([key, {label, Icon}]) => (
            <label key={key} className="icon-option h-auto! py-3 gap-1.5 text-xs!">
              <input type="radio" name="kind" className="sr-only" checked={kind === key} onChange={() => setKind(key)}/><Icon/>{label}
            </label>
          ))}
        </div>
        <p className="muted mt-2">{accountKinds[kind].note}</p>
      </fieldset>
      <NameField value={name} onChange={setName} placeholder="Ej. Cuenta de ahorro"/>
      {kind === BANK && <DigitsField value={lastDigits} onChange={setLastDigits}/>}
      {!account.id && hasBalance({kind}) && <BalanceField label="Cuánto hay ahora, en euros" value={balance} onChange={setBalance}/>}
    </FormDialog>
  )
}
