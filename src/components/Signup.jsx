import React, {useState} from 'react'
import {ArrowRight, UserPlus} from 'lucide-react'
import {api} from '../api.js'
import {AccessCard, PasswordField, UsernameField} from './AccessCard.jsx'

export const SIGNUP_PATH = '/crearusuario'
const MIN_PASSWORD = 12

const questionErrors = {403: 'Respuesta incorrecta.', 429: 'Demasiados intentos. Espera diez minutos.'}
const signupErrors = {
  ...questionErrors,
  409: 'Ese usuario ya existe. Elige otro nombre.',
}

/** Alta de usuarios. La respuesta se comprueba en el servidor, también al crear el usuario. */
export function Signup() {
  const [answer, setAnswer] = useState('')

  async function check({answer}) {
    await api('signup/check', 'POST', {answer})
    setAnswer(answer)
  }

  async function create({username, password, repeat}) {
    if (password !== repeat) throw new Error('Las contraseñas no coinciden.')
    await api('signup', 'POST', {answer, username, password})
    window.location.replace('/')
  }

  if (!answer) return (
    <AccessCard key="pregunta" title="Crear usuario" text="Responde a la pregunta para continuar." action="Continuar" Icon={ArrowRight}
      errors={questionErrors} onSubmit={check}>
      <PasswordField label="¿Cómo se llamaba el perro de San Blas?" name="answer" autoFocus autoComplete="off"/>
    </AccessCard>
  )

  return (
    <AccessCard key="alta" title="Crea tu usuario" text="Tus gastos solo los verás tú." action="Crear usuario" Icon={UserPlus}
      errors={signupErrors} onSubmit={create}>
      <UsernameField minLength={3}/>
      <PasswordField label="Contraseña" name="password" autoComplete="new-password" minLength={MIN_PASSWORD}/>
      <PasswordField label="Repite la contraseña" name="repeat" autoComplete="new-password" minLength={MIN_PASSWORD}/>
      <p className="muted">Mínimo {MIN_PASSWORD} caracteres.</p>
    </AccessCard>
  )
}
