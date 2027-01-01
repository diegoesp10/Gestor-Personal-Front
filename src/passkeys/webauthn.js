// Lo que hace el navegador al entrar con una llave de acceso (WebAuthn). La API manda y espera JSON, con lo binario en base64url. Se pasa de una forma a
// otra a mano porque Safari no trae parseCreationOptionsFromJSON ni toJSON hasta iOS 18.4. La cara y la huella no salen del dispositivo: viaja una firma.

// El dominio de una llave tiene que ser un nombre: en una IP no se puede.
const IP_HOST = /^(\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:.]+\])$/i

/** Si el navegador puede entrar así en esta dirección. */
export const passkeysSupported = () =>
  window.isSecureContext && typeof window.PublicKeyCredential === 'function' && !IP_HOST.test(window.location.hostname)

/** Si el propio dispositivo reconoce a la persona, por la cara, la huella o su código. */
export const recognizesPerson = async () =>
  passkeysSupported() && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false)

export function fromBase64Url(text) {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), c => c.charCodeAt(0))
}

export const toBase64Url = buffer =>
  btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const toDescriptors = list => list?.map(item => ({...item, id: fromBase64Url(item.id)}))

export const toCreationOptions = ({challenge, user, excludeCredentials, extensions, ...options}) => ({
  ...options,
  challenge: fromBase64Url(challenge),
  user: {...user, id: fromBase64Url(user.id)},
  excludeCredentials: toDescriptors(excludeCredentials),
})

export const toRequestOptions = ({challenge, allowCredentials, extensions, ...options}) => ({
  ...options,
  challenge: fromBase64Url(challenge),
  allowCredentials: toDescriptors(allowCredentials),
})

/** La respuesta del dispositivo, al crear una llave o al firmar con ella, como la espera la API. */
export function credentialToJson({id, rawId, type, authenticatorAttachment, response}) {
  const own = response.attestationObject
    ? {attestationObject: toBase64Url(response.attestationObject), transports: response.getTransports?.() ?? []}
    : {
      authenticatorData: toBase64Url(response.authenticatorData),
      signature: toBase64Url(response.signature),
      userHandle: response.userHandle && toBase64Url(response.userHandle),
    }
  return {
    id, type,
    rawId: toBase64Url(rawId),
    authenticatorAttachment: authenticatorAttachment ?? null,
    clientExtensionResults: {},
    response: {clientDataJSON: toBase64Url(response.clientDataJSON), ...own},
  }
}

const reasons = {
  // También llega si no hay ninguna llave de esta web: el navegador no los distingue, para no decir de más.
  NotAllowedError: 'No se ha podido comprobar que eres tú. Inténtalo otra vez.',
  InvalidStateError: 'Este dispositivo ya está añadido.',
  NotSupportedError: 'Este dispositivo no lo permite.',
}

/** Motivo de un fallo del navegador, para enseñarlo. */
export const reasonOf = error => reasons[error.name] ?? 'El dispositivo no ha respondido. Inténtalo otra vez.'

async function ask(request) {
  try {
    return credentialToJson(await request())
  } catch (e) {
    throw new Error(reasonOf(e), {cause: e})
  }
}

/** Crea una llave en este dispositivo, que pide la cara, la huella o el código. */
export const createPasskey = options => ask(() => navigator.credentials.create({publicKey: toCreationOptions(options)}))

/** Firma el reto con una llave de esta web. */
export const signWithPasskey = options => ask(() => navigator.credentials.get({publicKey: toRequestOptions(options)}))
