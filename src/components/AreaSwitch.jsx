import React from 'react'
import {ReceiptText, Scale, TrendingUp, Wallet} from 'lucide-react'

export const ACCOUNTS = 'cuentas'
export const EXPENSES = 'gastos'
export const INCOMES = 'ingresos'
export const COMPARE = 'comparador'

const areas = [
  {value: ACCOUNTS, label: 'Cuentas', Icon: Wallet},
  {value: EXPENSES, label: 'Gastos', Icon: ReceiptText},
  {value: INCOMES, label: 'Ingresos', Icon: TrendingUp},
  {value: COMPARE, label: 'Comparador', Icon: Scale},
]

/** Barra flotante, abajo y centrada, para cambiar de área. En móvil queda justo encima del menú de secciones. */
export function AreaSwitch({area, onChange}) {
  return (
    <div role="group" aria-label="Área" className="area-switch">
      {areas.map(({value, label, Icon}) => (
        <button key={value} aria-pressed={area === value} onClick={() => onChange(value)}><Icon/>{label}</button>
      ))}
    </div>
  )
}
