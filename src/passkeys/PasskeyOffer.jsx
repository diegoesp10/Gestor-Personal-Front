import React from 'react'
import {FormDialog} from '../components/FormDialog.jsx'
import {addDevice, decline, isReady, method} from './passkeys.js'

/** Recién entrado con la contraseña, propone no tener que escribirla más en este dispositivo. Se conteste lo que se conteste, sigue con `onClose`. */
export function PasskeyOffer({password, onClose}) {
  async function activate() {
    try {
      await addDevice(password)
    } catch (e) {
      // Si ya tenía su llave no falta nada: la próxima vez entrará con ella.
      if (!isReady()) throw e
    }
    await onClose()
  }

  function dismiss() {
    decline()
    onClose()
  }

  return (
    <FormDialog title={`¿Entrar con ${method()} la próxima vez?`} saveLabel="Activar" cancelLabel="Ahora no" onSave={activate} onClose={dismiss}>
      <p className="muted mt-3">No tendrás que escribir la contraseña en este dispositivo. Tu cara y tu huella no salen de él, y la contraseña sigue valiendo.</p>
      <p className="muted mt-2">Puedes activarlo o quitarlo cuando quieras en «Tu cuenta».</p>
    </FormDialog>
  )
}
