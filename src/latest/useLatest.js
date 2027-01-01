import {useEffect, useState} from 'react'
import {api, isSignedOut} from '../api.js'
import {searchParams} from '../search/search.js'
import {today} from './latest.js'

/** Últimos ingresos y gastos de una cuenta, o de todas. Se vuelven a pedir cuando cambia `version`, al recargar los datos. */
export function useLatest({account, version, onSignedOut}) {
  const [movements, setMovements] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const found = await api('accounts/latest?' + searchParams({to: today(), accountId: account}), 'GET', undefined, controller.signal)
        if (controller.signal.aborted) return
        setMovements(found)
        setFailed(false)
      } catch (e) {
        if (controller.signal.aborted) return
        if (isSignedOut(e)) return onSignedOut()
        setFailed(true)
      }
    }
    load()
    return () => controller.abort()
  }, [account, version])

  return {movements, failed}
}
