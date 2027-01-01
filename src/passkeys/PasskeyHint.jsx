import React, {useEffect, useState} from 'react'
import {AccessNote} from '../components/AccessCard.jsx'
import {method} from './passkeys.js'
import {recognizesPerson} from './webauthn.js'

/** Cómo entrar sin contraseña en un dispositivo que aún no lo tiene activado. Pedirle la llave antes de crearla acaba en un QR que no lleva a nada. */
export function PasskeyHint() {
  const [available, setAvailable] = useState(false)
  useEffect(() => { recognizesPerson().then(setAvailable) }, [])
  return available && <AccessNote>Para entrar con {method()}, entra una vez con tu contraseña y actívalo.</AccessNote>
}
