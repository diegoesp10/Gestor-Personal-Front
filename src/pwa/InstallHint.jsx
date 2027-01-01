import React from 'react'
import {Download, Share} from 'lucide-react'
import {isInstalled, isIos} from './device.js'
import {useInstall} from './install.js'

/** Cómo tener el gestor como app. No se ve si ya se ha abierto así o si el navegador no puede instalarla. */
export function InstallHint() {
  const install = useInstall()
  if (isInstalled()) return null
  if (isIos()) return (
    <p className="mt-5 px-4 text-center text-[13px] text-night-soft">
      Para tenerlo como app, pulsa Compartir <Share className="inline size-4! -mt-1" aria-hidden="true"/> y «Añadir a pantalla de inicio».
    </p>
  )
  if (!install) return null
  return (
    <div className="mt-5 text-center">
      <button className="inline-flex items-center gap-2 min-h-10 px-4 rounded-full text-[13px] font-semibold text-mint hover:bg-white/8" onClick={install}><Download/>Instalar como app</button>
    </div>
  )
}
