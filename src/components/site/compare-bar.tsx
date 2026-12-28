'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GitCompareArrows, X } from 'lucide-react'
import { usePropertyStore } from '@/stores/property-store'

// Barra fija: aparece apenas eliges la primera propiedad para comparar
export function CompareBar() {
  const { compareList, clearCompare } = usePropertyStore()
  const pathname = usePathname()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  if (!montado || compareList.length === 0 || pathname === '/comparar') return null
  return (
    <div className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] sm:w-auto">
      <div className="flex items-center gap-3 bg-noche text-white rounded-xl shadow-xl pl-4 pr-2 py-2">
        <GitCompareArrows className="w-4 h-4 text-white/70 shrink-0" />
        <span className="text-sm font-semibold whitespace-nowrap">Comparando {compareList.length} de 3</span>
        <Link
          href="/comparar"
          className="ml-auto h-9 px-4 inline-flex items-center rounded-lg bg-white text-noche text-sm font-bold whitespace-nowrap"
        >
          Ver comparación
        </Link>
        <button type="button" onClick={clearCompare} aria-label="Vaciar comparador" className="p-2 text-white/70 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
