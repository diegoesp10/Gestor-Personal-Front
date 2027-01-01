import React from 'react'

/** Campo numérico con su unidad a la derecha. El valor es texto: se lee con `numberOf`. */
export function NumberField({label, hideLabel = false, unit, optional = false, value, onChange, step = 1, className = '', ...props}) {
  const input = (
    <span className={'relative block ' + (hideLabel ? '' : 'mt-2')}>
      <input type="number" inputMode={step % 1 ? 'decimal' : 'numeric'} step={step} autoComplete="off" aria-label={hideLabel ? label : undefined}
        className={'field w-full mt-0! text-right tabular-nums ' + (unit ? 'pr-10!' : '')} value={value} onChange={e => onChange(e.target.value)}
        // Al desplazar la página con la rueda no debe cambiar el número.
        onWheel={e => e.currentTarget.blur()} {...props}/>
      {unit && <span className="absolute right-3.5 inset-y-0 flex items-center text-xs font-normal text-faint pointer-events-none">{unit}</span>}
    </span>
  )
  if (hideLabel) return <span className={'min-w-0 ' + className}>{input}</span>
  return <label className={'block min-w-0 ' + className}>{label} {optional && <span className="muted font-normal">(opcional)</span>}{input}</label>
}
