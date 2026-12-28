import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { getPropertyBySlug, listActiveProperties, SITE_URL, vendidaVencida } from '@/lib/properties-server'
import { formatPrice, formatArea, getPropertyTypeLabel, getEstadoComercial } from '@/lib/property-utils'
import { SiteFooter } from '@/components/site/site-footer'
import { FichaCliente } from './ficha-cliente'
import { CompareBar } from '@/components/site/compare-bar'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const p = await getPropertyBySlug(slug)
  if (!p) return { title: 'Propiedad no encontrada | MiPropiedad.pe', robots: { index: false } }
  const tipo = getPropertyTypeLabel(p.propertyType)
  const title = `${p.title} · ${tipo} en ${p.district}, Ica | MiPropiedad.pe`
  const description = `${tipo} de ${formatArea(p.areaTotal)} en ${p.district}, ${p.province}. ${formatPrice(p.price)}. Estado legal: ${p.statusLegal}. Ficha técnica, precio por m² y calculadora de cierre.`
  const url = `${SITE_URL}/propiedades/${p.slug}`
  const img = p.imageUrl ? (p.imageUrl.startsWith('http') ? p.imageUrl : `${SITE_URL}${p.imageUrl}`) : undefined
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'es_PE', siteName: 'MiPropiedad.pe', images: img ? [img] : undefined },
  }
}

export default async function FichaPage({ params }: Params) {
  const { slug } = await params
  const property = await getPropertyBySlug(slug)
  if (!property) notFound()
  // Vendida hace más de 90 días: lleva a las propiedades de su distrito
  if (vendidaVencida(property)) permanentRedirect(`/propiedades?distrito=${encodeURIComponent(property.district)}`)

  // Otras propiedades: primero del mismo distrito
  const todas = await listActiveProperties()
  const otras = todas
    .filter((p) => p.id !== property.id && p.estado !== 'vendida')
    .sort((a, b) => Number(b.district === property.district) - Number(a.district === property.district))
    .slice(0, 3)

  const estado = getEstadoComercial(property.estado)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: `${SITE_URL}/propiedades/${property.slug}`,
    image: property.imageUrl || undefined,
    datePosted: property.createdAt,
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'PEN',
      availability: estado.valor === 'disponible' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.district,
      addressRegion: property.department,
      addressCountry: 'PE',
    },
  }

  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <FichaCliente property={property} />

      {otras.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-4 pb-10">
          <h2 className="text-lg font-bold text-noche mb-4">
            Otras propiedades {otras[0].district === property.district ? `en ${property.district}` : 'en Ica'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {otras.map((p) => (
              <Link
                key={p.id}
                href={`/propiedades/${p.slug}`}
                className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="aspect-[16/10] bg-gray-100">
                  {p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-gray-900 line-clamp-1">{p.title}</p>
                  <p className="text-xs text-gray-500">{p.district} · {formatArea(p.areaTotal)}</p>
                  <p className="text-sm font-bold text-marca mt-1">{formatPrice(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
          <Link href="/propiedades" className="inline-block mt-4 text-sm font-semibold text-marca hover:underline">
            Ver todas las propiedades en Ica →
          </Link>
        </section>
      )}

      <SiteFooter />
      <CompareBar />
    </div>
  )
}
