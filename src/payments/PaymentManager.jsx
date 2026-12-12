import React, {useState} from 'react'
import {Pencil, Trash2, X} from 'lucide-react'
import {CARD} from '../finance.js'
import {CARD_KIND, methodOptions} from './methods.js'
import {PaymentForm} from './PaymentForm.jsx'

const count = n => `${n} ${n === 1 ? 'gasto' : 'gastos'}`

/** Tarjetas y cuentas del usuario. `onChange(ruta, método, datos)` guarda en la API y recarga. */
export function PaymentManager({methods, expenses, onChange}) {
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')
  const options = methodOptions(methods)
  const pending = expenses.filter(e => e.category === CARD && !e.paymentMethodId).length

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
    await onChange('payment-methods/' + id, 'PUT', body)
    setEditing(null)
  }

  return (
    <section className="panel p-5 sm:p-6">
      <h2>Mis tarjetas y cuentas</h2>
      <p className="muted mt-1">
        {methods.length ? 'Al añadir un gasto, elige debajo de la categoría con cuál lo pagas.' : 'Añade tus tarjetas y cuentas de banco para saber con cuál pagas cada gasto.'}
      </p>
      <ul className="my-4 divide-y divide-[#edf0f7]">
        {methods.map((method, i) => {
          const {Icon, color} = options[i]
          if (method.id === editing) return (
            <li key={method.id} className="py-3"><PaymentForm method={method} onSave={body => update(method.id, body)} onCancel={() => setEditing(null)}/></li>
          )
          return (
            <li key={method.id} className="py-3 flex flex-wrap items-center gap-3">
              <span className="symbol" style={{background: color + '20', color}}><Icon/></span>
              <div className="min-w-0 flex-1 basis-32">
                <b className="font-semibold break-words">{method.name}</b> <span className="tabular-nums whitespace-nowrap">···· {method.lastDigits}</span>
                <p className="muted">{deleting === method.id ? 'Sus gastos se conservan, sin asignar.' : count(expenses.filter(e => e.paymentMethodId === method.id).length)}</p>
              </div>
              <div className="ml-auto flex items-center gap-1">{deleting === method.id ? <>
                <button autoFocus className="icon-btn" aria-label="No eliminar" title="No eliminar" onClick={() => setDeleting(null)}><X/></button>
                <button className="btn text-red-700 border-red-200!" onClick={() => run('payment-methods/' + method.id, 'DELETE')}>Eliminar</button>
              </> : <>
                {method.kind === CARD_KIND && pending > 0 && <button className="btn" onClick={() => run(`payment-methods/${method.id}/assign-pending`, 'POST')}>Asignarle {count(pending)} sin asignar</button>}
                <button className="icon-btn" aria-label={'Editar ' + method.name} title="Editar" onClick={() => setEditing(method.id)}><Pencil/></button>
                <button className="icon-btn text-red-700" aria-label={'Eliminar ' + method.name} title="Eliminar" onClick={() => setDeleting(method.id)}><Trash2/></button>
              </>}</div>
            </li>
          )
        })}
      </ul>
      {error && <p role="alert" className="text-red-700 mb-3">{error}</p>}
      <PaymentForm onSave={body => onChange('payment-methods', 'POST', body)}/>
    </section>
  )
}
