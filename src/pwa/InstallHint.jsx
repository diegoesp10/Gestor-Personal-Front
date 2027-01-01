import React from 'react'
import {Download, Share} from 'lucide-react'
import {AccessLink, AccessNote} from '../components/AccessCard.jsx'
import {isInstalled, isIos} from './device.js'
import {useInstall} from './install.js'

/** Cómo tener el gestor como app. No se ve si ya se ha abierto así o si el navegador no puede instalarla. */
export function InstallHint() {
  const install = useInstall()
  if (isInstalled()) return null
  if (isIos()) return (
    <AccessNote>
      Para tenerlo como app, pulsa Compartir <Share className="inline size-4! -mt-1" aria-hidden="true"/> y «Añadir a pantalla de inicio».
    </AccessNote>
  )
  if (!install) return null
  return <AccessLink onClick={install}><Download/>Instalar como app</AccessLink>
}
