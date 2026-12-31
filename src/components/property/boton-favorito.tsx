'use client'

import { Heart } from 'lucide-react'
import { useGuardados } from '@/stores/property-store'

// Guarda la propiedad en «Mis favoritas» (en este navegador, sin cuenta)
export function BotonFavorito({ id, conTexto = false }: { id: string; conTexto?: boolean }) {
  const { favoritas, alternarFavorita } = useGuardados()
  const activa = favoritas.includes(id)
  return (
    <button
      type="button"
      aria-pressed={activa}
      aria-label={activa ? 'Quitar de favoritas' : 'Guardar en favoritas'}
      onClick={(e) => { e.stopPropagation(); alternarFavorita(id) }}
      className={`inline-flex items-center justify-center gap-1.5 h-9 shrink-0 rounded-md border text-xs font-bold transition-colors ${conTexto ? 'w-9 sm:w-auto sm:px-3' : 'w-9'} ${activa ? 'border-alerta bg-red-50 text-alerta' : 'border-gray-200 bg-white text-gray-600 hover:border-alerta hover:text-alerta'}`}
    >
      <Heart className={`w-4 h-4 ${activa ? 'fill-current' : ''}`} />
      {conTexto && <span className="hidden sm:inline">{activa ? 'Guardada' : 'Guardar'}</span>}
    </button>
  )
}
