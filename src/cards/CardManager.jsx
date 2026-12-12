import React, {useState} from 'react'
import {Pencil, Trash2, X} from 'lucide-react'
import {cardOption} from '../categories.js'
import {CARD} from '../finance.js'
import {CardForm} from './CardForm.jsx'

const count = n => `${n} ${n === 1 ? 'gasto' : 'gastos'}`

/** Tarjetas del usuario. `onChange(ruta, método, datos)` guarda en la API y recarga. */
export function CardManager({cards, expenses, onChange}) {
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')
  const pending = expenses.filter(e => e.category === CARD && !e.cardId).length

  async function run(...change) {
    setError('')
    try {
      await onChange(...change)
      setDeleting(null)
    } catch (e) {
      setError(e.message)
    }
  }

  async function update(id, body) {
    await onChange('cards/' + id, 'PUT', body)
    setEditing(null)
  }

  return (
    <section className="panel p-5 sm:p-6">
      <h2>Mis tarjetas</h2>
      <p className="muted mt-1">
        {cards.length ? 'Al añadir un gasto, elige la tarjeta en la columna de categoría.' : 'Añade tus tarjetas para saber con cuál pagas cada gasto.'}
      </p>
      <ul className="my-4 divide-y divide-[#edf0f7]">
        {cards.map((card, i) => {
          const {Icon, color} = cardOption(card, i)
          if (card.id === editing) return (
            <li key={card.id} className="py-3"><CardForm card={card} onSave={body => update(card.id, body)} onCancel={() => setEditing(null)}/></li>
          )
          return (
            <li key={card.id} className="py-3 flex flex-wrap items-center gap-3">
              <span className="symbol" style={{background: color + '20', color}}><Icon/></span>
              <div className="min-w-0 flex-1 basis-32">
                <b className="font-semibold break-words">{card.name}</b> <span className="tabular-nums whitespace-nowrap">···· {card.lastDigits}</span>
                <p className="muted">{deleting === card.id ? 'Sus gastos se conservan, sin tarjeta.' : count(expenses.filter(e => e.cardId === card.id).length)}</p>
              </div>
              <div className="ml-auto flex items-center gap-1">{deleting === card.id ? <>
                <button autoFocus className="icon-btn" aria-label="No eliminar" title="No eliminar" onClick={() => setDeleting(null)}><X/></button>
                <button className="btn text-red-700 border-red-200!" onClick={() => run('cards/' + card.id, 'DELETE')}>Eliminar</button>
              </> : <>
                {pending > 0 && <button className="btn" onClick={() => run(`cards/${card.id}/assign-pending`, 'POST')}>Asignarle {count(pending)} sin tarjeta</button>}
                <button className="icon-btn" aria-label={'Editar ' + card.name} title="Editar" onClick={() => setEditing(card.id)}><Pencil/></button>
                <button className="icon-btn text-red-700" aria-label={'Eliminar ' + card.name} title="Eliminar" onClick={() => setDeleting(card.id)}><Trash2/></button>
              </>}</div>
            </li>
          )
        })}
      </ul>
      {error && <p role="alert" className="text-red-700 mb-3">{error}</p>}
      <CardForm onSave={body => onChange('cards', 'POST', body)}/>
    </section>
  )
}
