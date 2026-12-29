'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { usePropertyStore } from '@/stores/property-store'
import { Destacadas } from '@/components/home/destacadas'

export function ListaFavoritas() {
  const { favoritos } = usePropertyStore()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  if (!montado) return null
  if (!favoritos.length) {
    return (
      <div className="mt-8 rounded-2xl border-[1.5px] border-dashed border-gray-300 bg-white p-8 text-center max-w-xl">
        <Heart className="w-8 h-8 text-gray-300 mx-auto" />
        <p className="mt-3 font-bold text-noche">Todavía no guardas ninguna.</p>
        <p className="text-gray-600 mt-1">Toca el corazón en una propiedad para guardarla aquí.</p>
        <Link href="/propiedades" className="mt-4 inline-flex items-center h-11 px-5 rounded-xl bg-marca text-white font-bold text-sm">Ver propiedades</Link>
      </div>
    )
  }
  return <Destacadas lista={favoritos} />
}
