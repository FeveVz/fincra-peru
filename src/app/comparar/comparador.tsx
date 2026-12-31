'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useGuardados, type Property } from '@/stores/property-store'
import { PropertyComparator } from '@/components/property/property-comparator'

export function Comparador({ publicadas }: { publicadas: Property[] }) {
  const { comparar, montado, depurar, alternarComparar, vaciarComparar } = useGuardados()
  useEffect(() => depurar(publicadas.map((p) => p.id)), [publicadas, depurar])
  if (!montado) return null
  const lista = comparar.map((id) => publicadas.find((p) => p.id === id)).filter((p): p is Property => !!p)
  if (!lista.length) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <p className="text-gray-600 mb-4">Aún no elegiste propiedades. Pulsa «Comparar» en hasta 3 tarjetas.</p>
        <Link href="/propiedades" className="h-11 px-5 inline-flex items-center rounded-xl bg-marca text-white font-semibold text-sm">
          Ver propiedades
        </Link>
      </div>
    )
  }
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
      <PropertyComparator properties={lista} onRemove={alternarComparar} onClear={vaciarComparar} />
    </div>
  )
}
