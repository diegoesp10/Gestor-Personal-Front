import React from 'react'
import * as Radix from '@radix-ui/react-select'
import {Check, ChevronDown, ChevronUp} from 'lucide-react'

function Option({value, label, Icon, color}) {
  return (
    <Radix.Item value={value} className="select-item">
      {Icon && <span className="select-icon" style={{background: color + '20', color}}><Icon/></span>}
      <Radix.ItemText>{label}</Radix.ItemText>
      <Radix.ItemIndicator className="ml-auto pl-3 text-[#6454df]"><Check/></Radix.ItemIndicator>
    </Radix.Item>
  )
}

/** Desplegable accesible. `groups` es una lista de {label?, options: [{value, label, Icon?, color?}]}. */
export function Select({label, value, onChange, groups, className = ''}) {
  const selected = groups.flatMap(g => g.options).find(o => o.value === value)
  return (
    <Radix.Root value={value} onValueChange={onChange}>
      <Radix.Trigger aria-label={label} className={'field select-trigger ' + className}>
        {selected?.Icon && <selected.Icon style={{color: selected.color}} className="shrink-0"/>}
        <span className="truncate"><Radix.Value/></span>
        <Radix.Icon className="select-chevron"><ChevronDown/></Radix.Icon>
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content position="popper" sideOffset={6} collisionPadding={12} className="select-content">
          <Radix.ScrollUpButton className="select-scroll"><ChevronUp/></Radix.ScrollUpButton>
          <Radix.Viewport className="p-1.5">
            {groups.map((g, i) => (
              <Radix.Group key={g.label ?? i}>
                {i > 0 && <Radix.Separator className="h-px bg-[#edf0f7] my-1.5 mx-2"/>}
                {g.label && <Radix.Label className="select-label">{g.label}</Radix.Label>}
                {g.options.map(o => <Option key={o.value} {...o}/>)}
              </Radix.Group>
            ))}
          </Radix.Viewport>
          <Radix.ScrollDownButton className="select-scroll"><ChevronDown/></Radix.ScrollDownButton>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
