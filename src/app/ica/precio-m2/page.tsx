import type { Metadata } from 'next'
import Link from 'next/link'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { INDEXAR } from '@/lib/indexar'
import { DISTRITOS_ICA, TIPOS_ZONA, esOperacion, resumenM2, slugTipo, slugZona } from '@/lib/zonas'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'

export const dynamic = 'force-dynamic'

// Con menos publicaciones el índice no dice nada útil: no se indexa
const MINIMO_PARA_INDEXAR = 10

const hoy = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' })
const soles = (n: number) => `S/ ${n.toLocaleString('es-PE')}`

async function datos() {
  const venta = (await listActiveProperties()).filter((p) => esOperacion(p, 'venta') && p.estado !== 'vendida')
  const distritos = [...new Set([...DISTRITOS_ICA, ...venta.map((p) => p.district)])]
  const filas = distritos
    .map((d) => ({ d, celdas: TIPOS_ZONA.map((t) => resumenM2(venta.filter((p) => p.district === d && p.propertyType === t.v))) }))
    .filter((f) => f.celdas.some(Boolean))
    .sort((a, b) => a.d.localeCompare(b.d, 'es'))
  return { total: venta.length, filas }
}

export async function generateMetadata(): Promise<Metadata> {
  const { total } = await datos()
  return {
    title: 'Precio por m² en Ica por distrito y tipo | MiPropiedad.pe',
    description: 'Precio promedio pedido por m² de terrenos, casas, departamentos y locales en venta en cada distrito de Ica, con número de publicaciones y fecha.',
    alternates: { canonical: `${SITE_URL}/ica/precio-m2` },
    robots: { index: INDEXAR && total >= MINIMO_PARA_INDEXAR, follow: true },
  }
}

export default async function PrecioM2Page() {
  const { total, filas } = await datos()
  const fecha = hoy()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Precio por m² pedido en Ica, por distrito y tipo de propiedad',
    description: `Promedio del precio pedido por m² en ${total} propiedades en venta publicadas en MiPropiedad.pe, calculado el ${fecha}.`,
    url: `${SITE_URL}/ica/precio-m2`,
    creator: { '@type': 'Organization', name: 'MiPropiedad.pe', url: SITE_URL },
    spatialCoverage: { '@type': 'Place', name: 'Departamento de Ica, Perú' },
    dateModified: new Date().toISOString().slice(0, 10),
    isAccessibleForFree: true,
    variableMeasured: 'Precio pedido por m² (soles)',
  }
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {total > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 md:px-8 py-10 md:py-14">
        <nav aria-label="Ruta" className="text-[13px] text-gray-500 flex gap-1.5">
          <Link href="/" className="hover:text-marca">Inicio</Link><span aria-hidden>›</span>
          <Link href="/ica" className="hover:text-marca">Ica</Link><span aria-hidden>›</span>
          <span className="text-noche font-bold">Precio por m²</span>
        </nav>
        <h1 className="mt-3 text-[30px] md:text-[42px] leading-tight font-bold tracking-tight text-noche">Precio por m² en Ica, por distrito y tipo</h1>
        <p className="mt-2 text-gray-600 max-w-3xl">
          Promedio del precio pedido en {total} {total === 1 ? 'propiedad' : 'propiedades'} en venta publicadas en MiPropiedad.pe, al {fecha}. Entre paréntesis, cuántas publicaciones hay detrás de cada cifra.{' '}
          <Link href="/guias/como-leer-el-precio-por-m2" className="text-marca font-bold">Cómo lo calculamos →</Link>
        </p>
        {filas.length ? (
          <div className="mt-8 overflow-x-auto rounded-2xl border-[1.5px] border-gray-200">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-niebla text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Distrito</th>
                  {TIPOS_ZONA.map((t) => <th key={t.v} className="px-4 py-3 font-bold text-right">{t.plural}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filas.map((f) => (
                  <tr key={f.d}>
                    <th className="px-4 py-3 font-bold text-noche"><Link href={`/ica/${slugZona(f.d)}`} className="hover:text-marca">{f.d}</Link></th>
                    {f.celdas.map((c, i) => (
                      <td key={TIPOS_ZONA[i].v} className="px-4 py-3 text-right whitespace-nowrap">
                        {c ? (
                          <Link href={`/ica/${slugZona(f.d)}/${slugTipo(TIPOS_ZONA[i], 'venta')}`} className="hover:text-marca">
                            <b className="text-noche">{soles(c.prom)}</b> <span className="text-gray-500 text-sm">({c.n})</span>
                          </Link>
                        ) : <span className="text-gray-300">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border-[1.5px] border-dashed border-gray-300 p-6 text-gray-600">Todavía no hay propiedades en venta publicadas para calcular el índice.</p>
        )}
        <p className="mt-4 text-xs text-gray-500">Es el precio que pide el vendedor, no el precio final de venta. No incluye alquileres ni propiedades vendidas.</p>
      </main>
      <SiteFooter />
    </div>
  )
}
