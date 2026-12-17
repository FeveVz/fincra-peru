'use client'

import { useRouter } from 'next/navigation'
import { PropertyDetail } from '@/components/property/property-detail'
import type { Property } from '@/stores/property-store'

export function FichaCliente({ property }: { property: Property }) {
  const router = useRouter()
  return (
    <PropertyDetail
      property={property}
      onBack={() => {
        if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) router.back()
        else router.push('/propiedades')
      }}
    />
  )
}
