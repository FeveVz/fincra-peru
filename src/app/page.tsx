import { Suspense } from 'react'
import { PropertyBrowser } from '@/components/property/property-browser'
import { listActiveProperties } from '@/lib/properties-server'

// Se arma en el servidor: Google ve las propiedades sin ejecutar JavaScript
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const properties = await listActiveProperties()
  return (
    <Suspense>
      <PropertyBrowser initial={properties} variant="home" />
    </Suspense>
  )
}
