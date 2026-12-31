import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { JsonLd } from '@/components/site/json-ld'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { CompareBar } from '@/components/site/compare-bar'
import { Destacadas } from '@/components/home/destacadas'
import { HeroBuscador, CabezaDestacadas, MapaTeaser, Zonas, IcaEnDatos, Pasos, Guias, Vende } from '@/components/home/secciones'

// Se arma en el servidor: Google ve las propiedades sin ejecutar JavaScript
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  // Si la base no responde, la portada sale igual, sin propiedades
  const lista = await listActiveProperties().catch((e) => { console.error('[portada]', e); return [] })
  const distritos = Array.from(new Set(lista.map((p) => p.district))).sort((a, b) => a.localeCompare(b, 'es'))
  const destacadas = [...lista]
    .filter((p) => p.estado !== 'vendida')
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3)

  // Quiénes somos, para Google y los asistentes de IA
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organizacion`,
      name: 'MiPropiedad.pe',
      url: SITE_URL,
      logo: `${SITE_URL}/marca/mipropiedad-horizontal-color.svg`,
      slogan: 'Compara con calma, elige con alma.',
      areaServed: { '@type': 'AdministrativeArea', name: 'Departamento de Ica, Perú' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'MiPropiedad.pe',
      url: SITE_URL,
      inLanguage: 'es-PE',
      publisher: { '@id': `${SITE_URL}/#organizacion` },
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <JsonLd datos={jsonLd} />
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
