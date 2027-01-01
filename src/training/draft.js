import {rekey} from './gym/gym.js'
import {joinSeconds} from './units.js'

const KEY = 'workoutDraft'

/**
 * Sesión a medias. En el gimnasio, el móvil puede cerrar la página entre serie y serie, y una ventana se cierra sin querer:
 * se guarda en el navegador con cada cambio hasta que se añade o se descarta. Null si no hay ninguna.
 */
export function savedDraft() {
  try {
    const form = JSON.parse(localStorage.getItem(KEY))
    return form && {...form, exercises: rekey(form.exercises)}
  } catch {
    return null
  }
}

const hasData = ({title, notes, exercises, duration, run, football}) =>
  !!(title || notes || exercises.length || joinSeconds(duration) || run.km || football.goals || football.assists)

/** Conserva el formulario, si tiene algo escrito. */
export function keepDraft(form) {
  if (hasData(form)) localStorage.setItem(KEY, JSON.stringify(form))
  else clearDraft()
}
export const clearDraft = () => localStorage.removeItem(KEY)
