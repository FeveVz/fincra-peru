'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { useGuardados, type Property } from '@/stores/property-store'
import { Destacadas } from '@/components/home/destacadas'

export function ListaFavoritas({ publicadas }: { publicadas: Property[] }) {
  const { favoritas, montado, depurar } = useGuardados()
  useEffect(() => depurar(publicadas.map((p) => p.id)), [publicadas, depurar])
  if (!montado) return null
  const lista = favoritas.map((id) => publicadas.find((p) => p.id === id)).filter((p): p is Property => !!p)
  if (!lista.length) {
    return (
      <div className="mt-8 rounded-2xl border-[1.5px] border-dashed border-gray-300 bg-white p-8 text-center max-w-xl">
        <Heart className="w-8 h-8 text-gray-300 mx-auto" />
        <p className="mt-3 font-bold text-noche">No tienes propiedades guardadas.</p>
        <p className="text-gray-600 mt-1">Toca el corazón en una propiedad para guardarla aquí.</p>
        <Link href="/propiedades" className="mt-4 inline-flex items-center h-11 px-5 rounded-xl bg-marca text-white font-bold text-sm">Ver propiedades</Link>
      </div>
    )
  }
  return <Destacadas lista={lista} />
}
