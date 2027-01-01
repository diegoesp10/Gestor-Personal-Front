import {ArrowDownLeft, ArrowUpRight} from 'lucide-react'
import {EXPENSE_COLOR, INCOME_COLOR} from '../compare/format.js'
import {hasBalance} from './accounts.js'
import {chargeStyle, isCredit} from './cards.js'
import {transferStyle} from './transfers.js'

// Los campos y sus valores se llaman como en la API: lo elegido se manda tal cual.
const TYPE = 'type'
const EXPENSE = 'Expense'
const INCOME = 'Income'
const TRANSFER = 'Transfer'
const CHARGE = 'Charge'

/**
 * Campos de los filtros de una cuenta: el tipo de movimiento y, según los elegidos, las categorías de gasto y los tipos de ingreso.
 * Un monedero solo tiene gastos, y sin tarjeta de crédito no hay cobros.
 */
export function movementFields({account, picked, categories, incomeKinds}) {
  const withBalance = hasBalance(account)
  const shows = type => !picked[TYPE]?.length || picked[TYPE].includes(type)
  return [
    {key: TYPE, label: 'Tipo de movimiento', options: [
      {value: EXPENSE, label: 'Gastos', Icon: ArrowUpRight, color: EXPENSE_COLOR},
      ...(withBalance ? [{value: INCOME, label: 'Ingresos', Icon: ArrowDownLeft, color: INCOME_COLOR}, {...transferStyle, value: TRANSFER}] : []),
      ...(account.cards.some(isCredit) ? [{...chargeStyle, value: CHARGE}] : []),
    ]},
    ...(shows(EXPENSE) ? [{key: 'category', label: 'Categoría de gasto', options: categories}] : []),
    ...(withBalance && shows(INCOME) ? [{key: 'kind', label: 'Tipo de ingreso', options: incomeKinds}] : []),
  ].filter(field => field.options.length > 1)
}
