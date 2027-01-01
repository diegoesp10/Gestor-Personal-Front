import {useRef} from 'react'

/**
 * Prepara un archivo y lo entrega a `send`. iOS solo deja abrir la hoja de compartir justo después de pulsar: si el archivo ha tardado,
 * lo conserva para la siguiente pulsación con la misma `key`. Devuelve si se ha entregado.
 */
export function usePreparedFile(send) {
  const ready = useRef(null)
  return async (key, prepare) => {
    const file = ready.current?.key === key ? ready.current.file : await prepare()
    const sent = await send(file)
    ready.current = sent ? null : {key, file}
    return sent
  }
}
