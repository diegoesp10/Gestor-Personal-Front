import {api} from '../api.js'
import {deviceName, isIos} from '../pwa/device.js'
import {createPasskey, recognizesPerson, signWithPasskey} from './webauthn.js'

/** Cómo llama a esto el dispositivo. Un iPhone con botón usa Touch ID, pero la web no puede saberlo. */
export const method = () => isIos() ? 'Face ID' : 'la cara o la huella'

// Lo que se sabe de este navegador: si ya ha entrado con una llave o si se ha dicho que no a activarla.
const KEY = 'passkey'
const READY = 'ready'
const DECLINED = 'declined'

export const isReady = () => localStorage.getItem(KEY) === READY
export const decline = () => localStorage.setItem(KEY, DECLINED)
export const forget = () => localStorage.removeItem(KEY)

/** Si hay que proponer activarlo tras entrar con la contraseña: una sola vez, y solo si el dispositivo reconoce a su dueño. */
export const shouldOffer = async () => !localStorage.getItem(KEY) && await recognizesPerson()

/** Inicia la sesión con la cara, la huella o el código del dispositivo. */
export async function signIn() {
  const {challengeId, options} = await api('passkeys/sign-in/start', 'POST')
  const credential = await signWithPasskey(options)
  try {
    await api('passkeys/sign-in', 'POST', {challengeId, credential})
  } catch (e) {
    // La llave se ha quitado del gestor, aunque siga en el dispositivo.
    if (e.status === 401) forget()
    throw e
  }
  localStorage.setItem(KEY, READY)
}

/** Añade este dispositivo. Pide la contraseña, porque quien lo tenga entrará sin ella. */
export async function addDevice(password) {
  const {challengeId, options} = await api('passkeys/start', 'POST', {password})
  const credential = await createPasskey(options).catch(e => {
    // Ya tiene una llave, aunque este navegador no lo supiera: la app del iPhone no comparte nada con Safari, y el llavero de iCloud la trae de otro dispositivo.
    if (e.cause?.name === 'InvalidStateError') localStorage.setItem(KEY, READY)
    throw e
  })
  const passkey = await api('passkeys', 'POST', {challengeId, credential, name: deviceName()})
  localStorage.setItem(KEY, READY)
  return passkey
}
