/** Grupos musculares del catálogo, en el orden en que se enseñan. */
export const muscles = [
  {value: 'Chest', label: 'Pecho'},
  {value: 'Back', label: 'Espalda'},
  {value: 'Shoulders', label: 'Hombro'},
  {value: 'Traps', label: 'Trapecio y cuello'},
  {value: 'Biceps', label: 'Bíceps'},
  {value: 'Triceps', label: 'Tríceps'},
  {value: 'Forearms', label: 'Antebrazo'},
  {value: 'Quads', label: 'Cuádriceps'},
  {value: 'Hamstrings', label: 'Femoral'},
  {value: 'Glutes', label: 'Glúteo'},
  {value: 'Hips', label: 'Aductores y abductores'},
  {value: 'Calves', label: 'Gemelo'},
  {value: 'Abs', label: 'Abdomen'},
  {value: 'LowerBack', label: 'Lumbar'},
  {value: 'FullBody', label: 'Cuerpo completo'},
  {value: 'Cardio', label: 'Cardio'},
]
export const muscleLabel = value => muscles.find(m => m.value === value)?.label ?? value

/** Cómo se hace un ejercicio. */
export const equipment = [
  {value: 'Barbell', label: 'Barra'},
  {value: 'EzBar', label: 'Barra Z'},
  {value: 'TrapBar', label: 'Barra hexagonal'},
  {value: 'Dumbbell', label: 'Mancuernas'},
  {value: 'Kettlebell', label: 'Pesa rusa'},
  {value: 'Machine', label: 'Máquina'},
  {value: 'Smith', label: 'Multipower'},
  {value: 'Cable', label: 'Polea'},
  {value: 'Landmine', label: 'Landmine'},
  {value: 'Plate', label: 'Disco'},
  {value: 'Band', label: 'Goma elástica'},
  {value: 'Suspension', label: 'TRX o anillas'},
  {value: 'Ball', label: 'Balón o fitball'},
  {value: 'Bodyweight', label: 'Peso corporal'},
  {value: 'Other', label: 'Otro'},
]
export const BODYWEIGHT = 'Bodyweight'
export const equipmentLabel = value => equipment.find(e => e.value === value)?.label ?? value
