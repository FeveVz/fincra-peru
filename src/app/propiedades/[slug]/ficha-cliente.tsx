'use client'

import { useRouter } from 'next/navigation'
import { PropertyDetail } from '@/components/property/property-detail'
import { hayPaginaAnterior } from '@/lib/navegacion'
import type { Property } from '@/stores/property-store'

export function FichaCliente({ property }: { property: Property }) {
  const router = useRouter()
  return (
    <PropertyDetail
      property={property}
      onBack={() => {
        if (hayPaginaAnterior()) router.back()
        else router.push('/propiedades')
      }}
    />
  )
}
