import React from 'react'
import {Select} from '../components/Select.jsx'
import {accountGroups, ALL_ACCOUNTS} from './accounts.js'

/** Selector de cuenta, común a gastos, ingresos y comparador. Con una sola cuenta no hay nada que elegir. */
export function AccountFilter({accounts, value, onChange}) {
  if (accounts.length < 2) return null
  return (
    <Select label="Cuenta" className="w-47" value={String(value)} onChange={id => onChange(Number(id))}
      groups={[{options: [{value: String(ALL_ACCOUNTS), label: 'Todas las cuentas'}]}, ...accountGroups(accounts)]}/>
  )
}
