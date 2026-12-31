import type { Metadata } from 'next'
import Link from 'next/link'
import { Map as MapIcon } from 'lucide-react'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { INDEXAR } from '@/lib/indexar'
import { DISTRITOS_ICA, m2Principal } from '@/lib/zonas'
import { JsonLd } from '@/components/site/json-ld'
import { TarjetaZona } from '@/components/zona/tarjeta-zona'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Propiedades en venta en Ica por distrito | MiPropiedad.pe',
  description: 'Terrenos, casas, departamentos y locales en venta en cada distrito del departamento de Ica, con precio por m² de lo publicado y qué hay cerca.',
  alternates: { canonical: `${SITE_URL}/ica` },
  robots: { index: INDEXAR, follow: true },
}

export default async function IcaPage() {
  const todas = await listActiveProperties()
  const nombres = [...new Set([...DISTRITOS_ICA, ...todas.map((p) => p.district)])].filter(Boolean)
  const zonas = nombres
    .map((d) => {
      const lista = todas.filter((p) => p.district === d)
      return { d, n: lista.length, m2: m2Principal(lista) }
    })
    .sort((a, b) => b.n - a.n || a.d.localeCompare(b.d, 'es'))
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Ica', item: `${SITE_URL}/ica` },
    ],
  }
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <JsonLd datos={jsonLd} />
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-niebla border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 md:py-12">
            <nav aria-label="Ruta" className="text-[13px] text-gray-500 flex gap-1.5">
              <Link href="/" className="hover:text-marca">Inicio</Link><span aria-hidden>›</span><span className="text-noche font-bold">Ica</span>
            </nav>
            <h1 className="mt-3 text-[30px] md:text-[42px] leading-tight font-bold tracking-tight text-noche">Propiedades en venta en Ica, por distrito</h1>
            <p className="mt-2 text-base md:text-[17px] text-gray-600 max-w-2xl">Elige tu zona: verás lo publicado, el precio por m² y qué hay cerca.</p>
            <Link href="/ica/mapa" className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-xl font-bold text-sm border-[1.5px] border-marca text-marca bg-white hover:bg-marca hover:text-white">
              <MapIcon className="w-4 h-4" /> Ver el mapa de Ica
            </Link>
            <Link href="/ica/precio-m2" className="mt-5 ml-2 inline-flex items-center h-11 px-5 rounded-xl font-bold text-sm text-marca hover:underline">
              Precio por m² por distrito →
            </Link>
          </div>
        </section>
        <section className="py-10 md:py-14">
          <div className="max-w-7xl mx-auto px-5 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {zonas.map((z) => <TarjetaZona key={z.d} {...z} />)}
          </div>
        </section>
      </main>
      <SiteFooter />
      <FloatingContact mensaje="Consulta desde Propiedades en Ica por distrito" />
    </div>
  )
}
