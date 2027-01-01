import React from 'react'
import {LockKeyhole} from 'lucide-react'
import {api} from '../api.js'
import {InstallHint} from '../pwa/InstallHint.jsx'
import {AccessCard, PasswordField, UsernameField} from './AccessCard.jsx'

const errors = {401: 'Usuario o contraseña incorrectos.'}

export function Login({onAccess}) {
  async function login(credentials) {
    await api('login', 'POST', credentials)
    await onAccess()
  }

  return (
    <AccessCard title="Tu espacio personal" text="Entra con tu usuario y contraseña." action="Entrar" Icon={LockKeyhole}
      errors={errors} onSubmit={login} footer={<InstallHint/>}>
      <UsernameField/>
      <PasswordField label="Contraseña" name="password" autoComplete="current-password"/>
    </AccessCard>
  )
}
