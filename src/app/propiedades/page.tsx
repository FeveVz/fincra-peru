import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PropertyBrowser } from '@/components/property/property-browser'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Propiedades en venta y alquiler en Ica: terrenos, casas y departamentos | MiPropiedad.pe',
  description:
    'Terrenos, casas, departamentos y locales en venta y alquiler en Ica con ficha técnica, estado legal, precio por m² y comparador. Compara con calma, elige con alma.',
  alternates: { canonical: `${SITE_URL}/propiedades` },
}

export default async function PropiedadesPage() {
  const properties = await listActiveProperties()
  return (
    <Suspense>
      <PropertyBrowser initial={properties} />
    </Suspense>
  )
}
