import React from 'react'

export function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-[19px] font-bold tracking-tight">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle className="fill-mint" cx="18" cy="18" r="18"/>
        <path className="stroke-night" d="M11 22v-3.5M18 24V12m7 10v-6" strokeWidth="4.4" strokeLinecap="round"/>
      </svg>
      {/* En la cabecera de los móviles más estrechos solo cabe el logotipo. */}
      <span className="in-[aside]:max-[359px]:sr-only">GestorPersonal</span>
    </div>
  )
}
