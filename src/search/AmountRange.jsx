import React from 'react'
import {MAX_AMOUNT} from '../components/amounts.js'
import {MoneyInput} from '../components/MoneyInput.jsx'
import {AMOUNT_BANDS, amountsLabel, NO_AMOUNTS, sameAmounts} from './filters.js'
import {RangeField} from './RangeField.jsx'

/** Importes entre los que se busca, los dos incluidos: escritos a mano o con una de las franjas habituales. */
export function AmountRange({value, error, onChange}) {
  const presets = AMOUNT_BANDS.map(band => {
    const active = sameAmounts(band, value)
    return {label: amountsLabel(band), active, onPick: () => onChange(active ? NO_AMOUNTS : band)}
  })
  return (
    <RangeField label="Importes" keys={['min', 'max']} {...{error, presets}}>
      {(key, label) => (
        <label className="filter-input relative">{label}
          <MoneyInput min={0} max={MAX_AMOUNT} className="pr-7!" value={value[key]} onChange={text => onChange({...value, [key]: text})}/>
          <span className="absolute right-3 bottom-0 h-[42px] flex items-center font-normal text-faint pointer-events-none">€</span>
        </label>
      )}
    </RangeField>
  )
}
