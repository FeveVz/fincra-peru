import { listActiveProperties } from '@/lib/properties-server'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { CompareBar } from '@/components/site/compare-bar'
import { Destacadas } from '@/components/home/destacadas'
import { HeroBuscador, CabezaDestacadas, MapaTeaser, Zonas, IcaEnDatos, Pasos, Guias, Vende } from '@/components/home/secciones'

// Se arma en el servidor: Google ve las propiedades sin ejecutar JavaScript
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const lista = await listActiveProperties()
  const distritos = Array.from(new Set(lista.map((p) => p.district))).sort((a, b) => a.localeCompare(b, 'es'))
  const destacadas = [...lista]
    .filter((p) => p.estado !== 'vendida')
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3)

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />
      <main className="flex-1">
        <HeroBuscador distritos={distritos} />
        {destacadas.length > 0 && (
          <section className="py-12 md:py-16">
            <div className="max-w-7xl mx-auto px-5 md:px-8">
              <CabezaDestacadas />
              <Destacadas lista={destacadas} />
            </div>
          </section>
        )}
        <MapaTeaser />
        <Zonas lista={lista} />
        <IcaEnDatos />
        <Pasos />
        <Guias />
        <Vende />
      </main>
      <SiteFooter />
      <CompareBar />
      <FloatingContact />
    </div>
  )
}
