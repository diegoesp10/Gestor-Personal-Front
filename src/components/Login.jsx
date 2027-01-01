import React, {useState} from 'react'
import {LockKeyhole, ScanFace} from 'lucide-react'
import {api} from '../api.js'
import {PasskeyHint} from '../passkeys/PasskeyHint.jsx'
import {PasskeyOffer} from '../passkeys/PasskeyOffer.jsx'
import {isReady, method, shouldOffer, signIn} from '../passkeys/passkeys.js'
import {passkeysSupported} from '../passkeys/webauthn.js'
import {InstallHint} from '../pwa/InstallHint.jsx'
import {AccessCard, AccessLink, PasswordField, UsernameField} from './AccessCard.jsx'

const errors = {401: 'Usuario o contraseña incorrectos.'}
const passkeyErrors = {401: 'Este dispositivo no está añadido a ningún usuario. Entra con tu contraseña.'}

/** Entrada a la aplicación. Si en este dispositivo ya se ha entrado con la cara o la huella, empieza por ahí; la contraseña vale siempre. */
export function Login({onAccess}) {
  const ready = passkeysSupported() && isReady()
  const [withPasskey, setWithPasskey] = useState(ready)
  // La contraseña con la que se acaba de entrar, mientras se propone activar este dispositivo.
  const [password, setPassword] = useState('')

  async function login(credentials) {
    await api('login', 'POST', credentials)
    if (await shouldOffer()) setPassword(credentials.password)
    else await onAccess()
  }

  async function loginWithPasskey() {
    await signIn()
    await onAccess()
  }

  if (withPasskey) return (
    <AccessCard key="llave" title="Tu espacio personal" text="Entra sin escribir la contraseña." action={`Entrar con ${method()}`} Icon={ScanFace}
      errors={passkeyErrors} onSubmit={loginWithPasskey} footer={<AccessLink onClick={() => setWithPasskey(false)}><LockKeyhole/>Usar la contraseña</AccessLink>}/>
  )

  return <>
    <AccessCard key="contraseña" title="Tu espacio personal" text="Entra con tu usuario y contraseña." action="Entrar" Icon={LockKeyhole}
      errors={errors} onSubmit={login}
      footer={<>{ready ? <AccessLink onClick={() => setWithPasskey(true)}><ScanFace/>Entrar con {method()}</AccessLink> : <PasskeyHint/>}<InstallHint/></>}>
      <UsernameField/>
      <PasswordField label="Contraseña" name="password" autoComplete="current-password"/>
    </AccessCard>
    {password && <PasskeyOffer password={password} onClose={onAccess}/>}
  </>
}
