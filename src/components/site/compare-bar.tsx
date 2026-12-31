'use client'

import Link from 'next/link'
import { GitCompareArrows, X } from 'lucide-react'
import { MAX_COMPARAR, useGuardados } from '@/stores/property-store'

// Barra fija: aparece apenas eliges la primera propiedad para comparar
export function CompareBar() {
  const { comparar, vaciarComparar } = useGuardados()
  if (!comparar.length) return null
  return (
    <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] sm:w-auto">
      <div className="flex items-center gap-3 bg-noche text-white rounded-xl shadow-xl pl-4 pr-2 py-2">
        <GitCompareArrows className="w-4 h-4 text-white/70 shrink-0" />
        <span className="text-sm font-semibold whitespace-nowrap">Comparando {comparar.length} de {MAX_COMPARAR}</span>
        <Link
          href="/comparar"
          className="ml-auto h-9 px-4 inline-flex items-center rounded-lg bg-white text-noche text-sm font-bold whitespace-nowrap"
        >
          Ver<span className="max-[374px]:hidden">&nbsp;comparación</span>
        </Link>
        <button type="button" onClick={vaciarComparar} aria-label="Vaciar comparador" className="p-2 text-white/70 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
