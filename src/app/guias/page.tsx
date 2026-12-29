import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/properties-server'
import { INDEXAR } from '@/lib/indexar'
import { GUIAS } from '@/content/guias'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'

export const metadata: Metadata = {
  title: 'Guías para comprar una propiedad en Ica | MiPropiedad.pe',
  description: 'Papeles que revisar, alcabala 2026 y cómo leer el precio por m², con fuente y fecha.',
  alternates: { canonical: `${SITE_URL}/guias` },
  robots: { index: INDEXAR, follow: true },
}

export default function GuiasPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 md:px-8 py-10 md:py-14">
        <p className="text-xs font-bold tracking-[0.14em] uppercase text-marca">Guías</p>
        <h1 className="mt-2 text-[30px] md:text-[42px] leading-tight font-bold tracking-tight text-noche">Antes de comprar en Ica, lee esto</h1>
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          {GUIAS.map((g) => (
            <Link key={g.slug} href={`/guias/${g.slug}`} className="rounded-2xl bg-niebla p-6 hover:ring-2 hover:ring-marca">
              <p className="text-xs font-bold uppercase tracking-wider text-marca">{g.kicker}</p>
              <h2 className="text-lg font-bold text-noche mt-2 leading-snug">{g.titulo}</h2>
              <p className="text-sm text-gray-600 mt-2">{g.descripcion}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
