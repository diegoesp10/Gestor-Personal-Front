import React, {useRef, useState} from 'react'
import {CircleCheck, Upload} from 'lucide-react'
import {runToForm, unitsOf} from '../form.js'
import {RUN} from '../kinds.js'
import {splitSeconds} from '../units.js'
import {importId, localStart, MAX_FILE_BYTES, readGpx} from './gpx.js'

/** Rellena el formulario con una carrera exportada de Strava. `onRead` recibe los campos leídos, que se pueden corregir antes de guardar. */
export function GpxImport({onRead}) {
  const input = useRef(null)
  const [read, setRead] = useState('')
  const [error, setError] = useState('')

  async function open(file) {
    setError('')
    setRead('')
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error('El archivo es demasiado grande.')
      const run = readGpx(await file.text())
      onRead({...localStart(run.start), title: run.title.slice(0, 100), duration: splitSeconds(run.seconds, unitsOf(RUN)), run: runToForm(run), externalId: importId(run.start)})
      setRead(file.name)
    } catch (e) {
      setError(e.message)
    }
  }

  return <>
    <button type="button" className="ticket-picker" onClick={() => input.current.click()}>
      {read ? <CircleCheck/> : <Upload/>}
      <span className="font-semibold text-center break-all">{read || 'Traer la carrera de Strava'}</span>
      <span className="muted text-center">{read ? 'Revisa los datos antes de añadirla.' : 'En la web de Strava: abre la actividad, pulsa «…» y «Exportar GPX».'}</span>
    </button>
    <input ref={input} type="file" accept=".gpx" hidden aria-label="Archivo GPX" onChange={e => {
      const [file] = e.target.files
      // Así se puede volver a elegir el mismo archivo.
      e.target.value = ''
      if (file) open(file)
    }}/>
    {error && <p role="alert" className="text-sm text-red-700 mt-2">{error}</p>}
  </>
}
