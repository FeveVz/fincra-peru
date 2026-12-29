'use client'

import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { usePropertyStore, type Property } from '@/stores/property-store'

// Guarda la propiedad en «Mis favoritas» (en este navegador, sin cuenta)
export function BotonFavorito({ property, conTexto = false }: { property: Property; conTexto?: boolean }) {
  const { favoritos, toggleFavorito } = usePropertyStore()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  const activa = montado && favoritos.some((p) => p.id === property.id)
  return (
    <button
      type="button"
      aria-pressed={activa}
      aria-label={activa ? 'Quitar de favoritas' : 'Guardar en favoritas'}
      onClick={(e) => { e.stopPropagation(); toggleFavorito(property) }}
      className={`inline-flex items-center justify-center gap-1.5 h-9 rounded-md border text-xs font-bold transition-colors ${conTexto ? 'w-9 sm:w-auto sm:px-3' : 'w-9'} ${activa ? 'border-alerta bg-red-50 text-alerta' : 'border-gray-200 bg-white text-gray-600 hover:border-alerta hover:text-alerta'}`}
    >
      <Heart className={`w-4 h-4 ${activa ? 'fill-current' : ''}`} />
      {conTexto && <span className="hidden sm:inline">{activa ? 'Guardada' : 'Guardar'}</span>}
    </button>
  )
}
