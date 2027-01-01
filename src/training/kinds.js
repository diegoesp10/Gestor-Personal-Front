import {Angry, Dumbbell, Footprints, Frown, Laugh, Meh, Smile, Volleyball} from 'lucide-react'
import {ORANGE, TEAL, VIOLET} from '../theme.js'

export const GYM = 'Gym'
export const FOOTBALL = 'Football'
export const RUN = 'Run'
export const MATCH = 'Match'
export const PRACTICE = 'Training'

/** Tipos de entrenamiento, siempre en este orden y con el mismo color en todas las gráficas. */
export const kinds = [
  {value: GYM, label: 'Gimnasio', Icon: Dumbbell, color: VIOLET},
  {value: FOOTBALL, label: 'Fútbol', Icon: Volleyball, color: TEAL},
  {value: RUN, label: 'Correr', Icon: Footprints, color: ORANGE},
]
export const kindOf = workout => kinds.find(k => k.value === workout.kind)

export const footballKinds = [{value: MATCH, label: 'Partido'}, {value: PRACTICE, label: 'Entrenamiento'}]

/** Cómo se ha sentido, de 1 a 5. */
export const feelings = [
  {value: 1, label: 'Fatal', Icon: Angry},
  {value: 2, label: 'Flojo', Icon: Frown},
  {value: 3, label: 'Normal', Icon: Meh},
  {value: 4, label: 'Bien', Icon: Smile},
  {value: 5, label: 'Genial', Icon: Laugh},
]
export const feelingOf = workout => feelings.find(f => f.value === workout.feeling)
