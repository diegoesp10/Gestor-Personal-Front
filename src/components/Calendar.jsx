import React from 'react'
import {DayPicker} from '@daypicker/react'
import {es} from '@daypicker/react/locale/es'
import {ChevronDown, ChevronLeft, ChevronRight} from 'lucide-react'
import {months} from '../finance.js'
import {today} from '../latest/latest.js'

// El calendario usa fechas del navegador; la aplicación, AAAA-MM-DD.
const toDate = date => new Date(...date.split('-').map((n, i) => n - (i === 1 ? 1 : 0)))
const fromDate = date => date.toLocaleDateString('sv-SE')

const weekdays = ['D', 'L', 'M', 'X', 'J', 'V', 'S']
const formatters = {formatWeekdayName: date => weekdays[date.getDay()], formatMonthDropdown: date => months[date.getMonth()]}

/** Botones para cambiar de mes. Los de la librería van en un <nav>, que aquí es el menú de la aplicación y tomaría su aspecto. */
function MonthButtons({className, previousMonth, nextMonth, onPreviousClick, onNextClick}) {
  return (
    <div className={className}>
      <button type="button" className="icon-btn" aria-label="Mes anterior" disabled={!previousMonth} onClick={onPreviousClick}><ChevronLeft/></button>
      <button type="button" className="icon-btn" aria-label="Mes siguiente" disabled={!nextMonth} onClick={onNextClick}><ChevronRight/></button>
    </div>
  )
}
const components = {Nav: MonthButtons, Chevron: () => <ChevronDown/>}

// Años que se pueden elegir en la cabecera, contados desde este.
const YEARS_BACK = 20, YEARS_AHEAD = 5

/** Calendario de un mes con las fechas entre `from` y `to` marcadas. `month` es una fecha del mes que se ve, que cambia `onMonth`, y `onPick` recibe el día pulsado. */
export function Calendar({from, to, month, onMonth, onPick}) {
  const [first, last] = [from || to, to || from].sort()
  const year = new Date().getFullYear()
  return (
    <DayPicker className="date-calendar" locale={es} mode="range" captionLayout="dropdown" showOutsideDays fixedWeeks {...{formatters, components}}
      startMonth={new Date(year - YEARS_BACK, 0)} endMonth={new Date(year + YEARS_AHEAD, 11)} today={toDate(today())}
      month={toDate(month)} onMonthChange={date => onMonth(fromDate(date))}
      selected={first && {from: toDate(first), to: toDate(last)}} onSelect={(_, day) => onPick(fromDate(day))}/>
  )
}
