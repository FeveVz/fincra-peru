'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePropertyStore } from '@/stores/property-store'
import { PropertyComparator } from '@/components/property/property-comparator'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'

export default function CompararPage() {
  const { compareList, removeFromCompare, clearCompare } = usePropertyStore()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])

  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-bold text-noche mb-6">Comparar propiedades</h1>
        {!montado ? null : compareList.length > 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
            <PropertyComparator properties={compareList} onRemove={removeFromCompare} onClear={clearCompare} />
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-600 mb-4">Aún no elegiste propiedades. Pulsa «Comparar» en hasta 3 tarjetas.</p>
            <Link href="/propiedades" className="h-11 px-5 inline-flex items-center rounded-xl bg-marca text-white font-semibold text-sm">
              Ver propiedades
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
      <FloatingContact />
    </div>
  )
}
