'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { HonestPropertyCard } from '@/components/property/honest-property-card'
import { usePropertyStore, type Property } from '@/stores/property-store'

export function Destacadas({ lista }: { lista: Property[] }) {
  const router = useRouter()
  const { compareList, toggleCompare } = usePropertyStore()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">
      {lista.map((p) => (
        <HonestPropertyCard
          key={p.id}
          property={p}
          onSelect={() => router.push(`/propiedades/${p.slug}`)}
          onCompare={toggleCompare}
          isComparing={montado && compareList.some((c) => c.id === p.id)}
        />
      ))}
    </div>
  )
}
