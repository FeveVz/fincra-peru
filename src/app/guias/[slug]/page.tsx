import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SITE_URL } from '@/lib/properties-server'
import { INDEXAR_GUIAS } from '@/lib/indexar'
import { GUIAS, guiaPorSlug, relacionadas } from '@/content/guias'
import { JsonLd } from '@/components/site/json-ld'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { ClosingCalculator } from '@/components/property/closing-calculator'

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return GUIAS.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = guiaPorSlug((await params).slug)
  if (!g) return { robots: { index: false } }
  const url = `${SITE_URL}/guias/${g.slug}`
  return {
    title: `${g.titulo} | MiPropiedad.pe`,
    description: g.descripcion,
    alternates: { canonical: url },
    robots: { index: INDEXAR_GUIAS, follow: true },
    openGraph: { title: g.titulo, description: g.descripcion, url, type: 'article', images: ['/og.jpg'], locale: 'es_PE', siteName: 'MiPropiedad.pe' },
    twitter: { card: 'summary_large_image', title: g.titulo, description: g.descripcion },
  }
}

const fecha = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })

// Siguiente paso según lo que busca el lector: publicar o ver propiedades
function Cierre({ vender }: { vender: boolean }) {
  return (
    <aside className="mt-10 rounded-2xl bg-marca text-white p-6 md:p-8">
      <p className="text-xl md:text-2xl font-bold">{vender ? 'Publica tu propiedad gratis' : 'Mira qué hay en venta en Ica'}</p>
      <p className="mt-1.5 text-white/85">{vender ? 'La mostramos con fotos, medidas, precio por m² y su ubicación en el mapa.' : 'Compara precio por m², medidas, papeles y qué hay cerca.'}</p>
      <Link href={vender ? '/publica' : '/propiedades'} className="mt-4 inline-flex h-11 items-center px-5 rounded-xl bg-white text-marca font-bold text-sm hover:bg-luz hover:text-noche">
        {vender ? 'Publicar mi propiedad' : 'Ver propiedades'}
      </Link>
    </aside>
  )
}

export default async function GuiaPage({ params }: Params) {
  const g = guiaPorSlug((await params).slug)
  if (!g) notFound()
  const url = `${SITE_URL}/guias/${g.slug}`
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.titulo,
      description: g.descripcion,
      dateModified: g.revisada,
      inLanguage: 'es-PE',
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'MiPropiedad.pe', url: SITE_URL },
      publisher: { '@type': 'Organization', name: 'MiPropiedad.pe', url: SITE_URL },
      ...(g.fuentes.length ? { citation: g.fuentes.map((f) => f.url) } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: g.preguntas.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Guías', item: `${SITE_URL}/guias` },
        { '@type': 'ListItem', position: 3, name: g.titulo },
      ],
    },
  ]
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <JsonLd datos={jsonLd} />
      <SiteHeader />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-5 md:px-8 py-10 md:py-14">
          <nav aria-label="Ruta" className="text-[13px] text-gray-500 flex gap-1.5">
            <Link href="/" className="hover:text-marca">Inicio</Link><span aria-hidden>›</span>
            <Link href="/guias" className="hover:text-marca">Guías</Link>
          </nav>
          <p className="mt-4 text-xs font-bold tracking-[0.14em] uppercase text-marca">{g.kicker}</p>
          <h1 className="mt-2 text-[28px] md:text-[40px] leading-tight font-bold tracking-tight text-noche">{g.titulo}</h1>
          <p className="mt-3 text-[17px] text-gray-600">{g.descripcion}</p>
          <p className="mt-2 text-xs text-gray-500">Revisada el {fecha(g.revisada)}</p>
          {g.bloques.map((b) => (
            <section key={b.h2} className="mt-8">
              <h2 className="text-[22px] md:text-[26px] font-bold tracking-tight text-noche">{b.h2}</h2>
              {b.p?.map((t) => <p key={t} className="mt-3 text-[17px] leading-relaxed text-gray-800">{t}</p>)}
              {b.lista && (
                <ul className="mt-3 space-y-2 list-disc pl-5 text-[17px] leading-relaxed text-gray-800">
                  {b.lista.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              {b.enlace && <Link href={b.enlace.href} className="mt-3 inline-block font-bold text-marca hover:underline">{b.enlace.t} →</Link>}
            </section>
          ))}
          {g.calculadora && <section className="mt-10" aria-label="Calculadora de gastos"><ClosingCalculator /></section>}
          <Cierre vender={g.para === 'vender'} />
          <section className="mt-10 border-t border-gray-200 pt-8">
            <h2 className="text-[22px] md:text-[26px] font-bold tracking-tight text-noche">Preguntas frecuentes</h2>
            <div className="mt-3 divide-y divide-gray-200">
              {g.preguntas.map((x) => (
                <div key={x.q} className="py-4">
                  <h3 className="font-bold text-noche text-[17px]">{x.q}</h3>
                  <p className="mt-1.5 text-gray-700 leading-relaxed">{x.a}</p>
                </div>
              ))}
            </div>
          </section>
          {(g.fuentes.length > 0 || g.aviso) && (
            <footer className="mt-8 rounded-xl bg-niebla p-5 text-sm text-gray-600">
              {g.fuentes.length > 0 && (
                <>
                  <p className="font-bold text-noche">Fuentes</p>
                  <ul className="mt-2 space-y-1">
                    {g.fuentes.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer" className="text-marca underline">{f.t}</a></li>)}
                  </ul>
                </>
              )}
              {g.aviso && <p className={g.fuentes.length ? 'mt-3' : ''}>{g.aviso}</p>}
            </footer>
          )}
          <section className="mt-10">
            <h2 className="text-[20px] font-bold text-noche">Sigue leyendo</h2>
            <ul className="mt-3 space-y-3">
              {relacionadas(g).map((r) => (
                <li key={r.slug}><Link href={`/guias/${r.slug}`} className="font-semibold text-marca hover:underline">{r.titulo}</Link></li>
              ))}
            </ul>
          </section>
        </article>
      </main>
      <SiteFooter />
      <FloatingContact mensaje={`Consulta desde la guía: ${g.titulo}`} />
    </div>
  )
}
