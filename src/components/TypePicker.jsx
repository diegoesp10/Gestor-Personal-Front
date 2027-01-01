import React from 'react'

/** Pestañas para elegir un tipo. `options` son [{value, label, Icon, color}] y `value` el elegido, o una lista si se pueden elegir varios. */
export function TypePicker({label, options, value, onChange, className = ''}) {
  return (
    <div role="group" aria-label={label} className={'type-picker ' + className}>
      {options.map(({value: type, label, Icon, color}) => (
        <button key={type} type="button" aria-pressed={[value].flat().includes(type)} style={{'--tone': color}} onClick={() => onChange(type)}>
          <span className="symbol"><Icon/></span>{label}
        </button>
      ))}
    </div>
  )
}
