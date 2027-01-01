import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/properties-server'
import { INDEXAR } from '@/lib/indexar'
import { TERMINOS, TERMINOS_FECHA } from '@/content/terminos'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'

export const metadata: Metadata = {
  title: 'Términos y condiciones | MiPropiedad.pe',
  description: 'Condiciones para publicar, buscar y consultar propiedades en MiPropiedad.pe.',
  alternates: { canonical: `${SITE_URL}/terminos` },
  robots: { index: INDEXAR, follow: true },
}

export default function TerminosPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-5 md:px-8 py-10 md:py-14">
          <nav aria-label="Ruta" className="text-[13px] text-gray-500">
            <Link href="/" className="hover:text-marca">Inicio</Link>
          </nav>
          <h1 className="mt-4 text-[28px] md:text-[40px] leading-tight font-bold tracking-tight text-noche">Términos y condiciones</h1>
          <p className="mt-2 text-xs text-gray-500">Actualizados el {TERMINOS_FECHA}</p>
          {TERMINOS.map((s) => (
            <section key={s.id} id={s.id} className="mt-8 scroll-mt-24">
              <h2 className="text-[20px] md:text-[24px] font-bold tracking-tight text-noche">{s.h2}</h2>
              {s.p?.map((t) => <p key={t} className="mt-3 text-base leading-relaxed text-gray-800">{t}</p>)}
              {s.lista && (
                <ul className="mt-3 space-y-2 list-disc pl-5 text-base leading-relaxed text-gray-800">
                  {s.lista.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter />
    </div>
  )
}
