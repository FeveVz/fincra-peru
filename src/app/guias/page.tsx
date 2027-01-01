import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/properties-server'
import { INDEXAR_GUIAS } from '@/lib/indexar'
import { GUIAS } from '@/content/guias'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'

export const metadata: Metadata = {
  title: 'Cómo comprar y vender propiedades en Ica: guías | MiPropiedad.pe',
  description: 'Pasos, documentos, impuestos y gastos para comprar o vender un terreno o una casa en Ica, con fuente y fecha.',
  alternates: { canonical: `${SITE_URL}/guias` },
  robots: { index: INDEXAR_GUIAS, follow: true },
}

const SECCIONES = [
  { para: 'vender', t: 'Si quieres vender' },
  { para: 'comprar', t: 'Si quieres comprar' },
  { para: 'ambos', t: 'Costos y precios' },
] as const

export default function GuiasPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 md:px-8 py-10 md:py-14">
        <p className="text-xs font-bold tracking-[0.14em] uppercase text-marca">Guías</p>
        <h1 className="mt-2 text-[30px] md:text-[42px] leading-tight font-bold tracking-tight text-noche">Cómo comprar y vender una propiedad en Ica</h1>
        {SECCIONES.map((s) => (
          <section key={s.para} className="mt-9">
            <h2 className="text-[22px] md:text-[26px] font-bold tracking-tight text-noche">{s.t}</h2>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              {GUIAS.filter((g) => g.para === s.para).map((g) => (
                <Link key={g.slug} href={`/guias/${g.slug}`} className="rounded-2xl bg-niebla p-6 hover:ring-2 hover:ring-marca">
                  <p className="text-xs font-bold uppercase tracking-wider text-marca">{g.kicker}</p>
                  <h3 className="text-lg font-bold text-noche mt-2 leading-snug">{g.titulo}</h3>
                  <p className="text-sm text-gray-600 mt-2">{g.descripcion}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  )
}
