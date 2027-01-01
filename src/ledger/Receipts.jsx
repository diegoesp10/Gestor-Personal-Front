import React, {useId, useRef, useState} from 'react'
import {ArrowUpRight, FileText, Image, Link2, Paperclip, Plus, Trash2, Upload, X} from 'lucide-react'
import {apiFile} from '../api.js'
import {opensInShareSheet, shareFile} from '../pwa/files.js'
import {usePreparedFile} from '../pwa/usePreparedFile.js'
import {MAX_ITEMS, safeUrl, validateReceipts} from './receipts.js'

const size = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.ceil(n / 1024) + ' KB'

function Receipt({entry, item, remove}) {
  const name = item.file?.name ?? item.name
  const Icon = item.url ? Link2 : /\.pdf$/i.test(name) ? FileText : Image
  const path = item.id && !item.url ? 'expenses/' + entry.id + '/receipts/' + item.id : null
  const href = item.url ? safeUrl(item.url) : path && '/api/' + path
  const [notice, setNotice] = useState('')
  const label = notice || (item.url ? item.url : size(item.file?.size ?? item.size))
  const share = usePreparedFile(shareFile)

  async function open(event) {
    if (!path || !opensInShareSheet()) return
    event.preventDefault()
    setNotice('Abriendo…')
    try {
      setNotice(await share(path, () => apiFile(path, name)) ? '' : 'Listo. Pulsa otra vez para abrirlo.')
    } catch {
      setNotice('No se pudo abrir. Inténtalo de nuevo.')
    }
  }

  const body = <>
    <span className="symbol bg-accent-wash text-accent-deep"><Icon/></span>
    <div className="min-w-0 grow">
      <div className="truncate font-semibold" title={name}>{name}</div>
      <div className="muted truncate" title={label}>{label}</div>
    </div>
    {href && <ArrowUpRight className="shrink-0 text-accent"/>}
  </>
  const style = 'flex min-w-0 flex-1 items-center gap-3 p-3'
  return <li className="flex items-center rounded-2xl border border-line pr-2">
    {href ? <a href={href} target="_blank" rel="noopener noreferrer" onClick={open} className={style + ' hover:text-accent-deep'}>{body}</a>
      : <div className={style}>{body}</div>}
    {remove && <button className="icon-btn text-red-700" type="button" aria-label={'Quitar ' + name} onClick={remove}><Trash2/></button>}
  </li>
}

export function Receipts({entry, items, onChange, disabled = false}) {
  const editing = !!onChange
  const dialog = useRef(null)
  const picker = useRef(null)
  const heading = useId()
  const [draft, setDraft] = useState([])
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  if (!editing && !items.length) return null

  function open() {
    setDraft(items)
    setLink('')
    setError('')
    dialog.current.showModal()
  }
  function update(next) {
    const message = validateReceipts(next)
    setError(message)
    if (message) return false
    setDraft(next)
    return true
  }
  function addLink(done = false) {
    const url = safeUrl(link.trim())
    if (!url) return setError('Pega una URL completa, por ejemplo https://tienda.es/ticket.')
    if (draft.some(r => r.url === url)) return setError('Ese enlace ya está en la lista.')
    const next = [...draft, {url, name: new URL(url).hostname}]
    if (!update(next)) return
    setLink('')
    if (done) finish(next)
  }
  function finish(next) {
    if (editing) onChange(next)
    dialog.current.close()
  }
  function choose(event) {
    const files = Array.from(event.target.files, file => ({file}))
    event.target.value = ''
    update([...draft, ...files])
  }

  return <div onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
    <button type="button" disabled={disabled} onClick={open} aria-haspopup="dialog"
      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-deep hover:bg-accent-tint rounded-full py-1.5 px-2 -ml-2">
      <Paperclip className="size-4!"/>{items.length ? items.length + (items.length === 1 ? ' ticket' : ' tickets') : 'Adjuntar ticket'}
    </button>
    <dialog ref={dialog} aria-labelledby={heading} className="ticket-dialog" onClose={() => setDraft([])}>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 id={heading}>Tickets del gasto</h2>
          <p className="muted truncate">{entry.title || 'Nuevo movimiento'}</p>
        </div>
        <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Cerrar"><X/></button>
      </div>
      {draft.length > 0 && <ul className="grid gap-2 mt-4">
        {draft.map((item, index) => <Receipt key={item.id ?? item.url ?? 'file-' + index} entry={entry} item={item}
          remove={editing ? () => update(draft.filter((_, n) => n !== index)) : null}/>)}
      </ul>}
      {editing && <>
        {draft.length < MAX_ITEMS && <>
          <input ref={picker} type="file" className="hidden" multiple onChange={choose} aria-label="Seleccionar tickets"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"/>
          <button type="button" className="ticket-picker" onClick={() => picker.current.click()}>
            <Upload/><span className="font-semibold">Elegir archivos o fotos</span>
            <span className="muted">PDF, JPG, PNG o WebP · 8 MB por archivo</span>
          </button>
          <label className="block mt-4" htmlFor={heading + '-url'}>Enlace al ticket</label>
          <div className="flex items-center gap-2 mt-2">
            <input id={heading + '-url'} type="url" inputMode="url" className="field flex-1" placeholder="https://…" value={link}
              onChange={e => { setLink(e.target.value); setError('') }}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLink() } }}/>
            <button type="button" className="btn" aria-label="Añadir enlace" onClick={() => addLink()}><Plus/></button>
          </div>
        </>}
        {error && <p className="text-sm text-red-700 mt-2" role="alert">{error}</p>}
        <p className="muted mt-4">{draft.length} de {MAX_ITEMS} tickets · 20 MB en total</p>
        <p className="muted mt-1">Los cambios se aplican al guardar el gasto.</p>
        <div className="flex gap-2 justify-end mt-5">
          <button type="button" className="btn" onClick={() => dialog.current.close()}>Cancelar</button>
          <button type="button" className="primary" onClick={() => link.trim() ? addLink(true) : finish(draft)}>Listo</button>
        </div>
      </>}
    </dialog>
  </div>
}
