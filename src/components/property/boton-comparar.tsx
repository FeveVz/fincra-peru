'use client'

import { GitCompareArrows } from 'lucide-react'
import { MAX_COMPARAR, useGuardados } from '@/stores/property-store'

export function BotonComparar({ id, largo = false }: { id: string; largo?: boolean }) {
  const { comparar, alternarComparar } = useGuardados()
  const activa = comparar.includes(id)
  const lleno = !activa && comparar.length >= MAX_COMPARAR
  const texto = activa ? 'Comparando' : lleno ? `Ya hay ${MAX_COMPARAR}` : 'Comparar'
  return (
    <button
      type="button"
      disabled={lleno}
      aria-pressed={activa}
      title={lleno ? `Solo se comparan ${MAX_COMPARAR}: quita una para agregar esta` : undefined}
      aria-label={activa ? 'Quitar del comparador' : lleno ? `Comparador lleno (${MAX_COMPARAR})` : 'Agregar al comparador'}
      onClick={(e) => { e.stopPropagation(); alternarComparar(id) }}
      className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-md border text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-50 ${activa ? 'border-marca bg-marca text-white hover:bg-marca-hover' : 'border-gray-200 bg-white text-gray-700 enabled:hover:border-marca enabled:hover:text-marca'}`}
    >
      <GitCompareArrows className="w-3.5 h-3.5" />
      <span className={largo ? 'sm:hidden' : ''}>{texto}</span>
      {largo && <span className="hidden sm:inline">{activa ? 'En el comparador' : lleno ? `Comparador lleno (${MAX_COMPARAR})` : 'Agregar a comparar'}</span>}
    </button>
  )
}
