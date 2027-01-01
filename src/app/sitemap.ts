import type { MetadataRoute } from 'next'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { INDEXAR, INDEXAR_GUIAS, esDemo } from '@/lib/indexar'
import { GUIAS } from '@/content/guias'
import { DISTRITOS_ICA, TIPOS_ZONA, esOperacion, slugTipo, slugZona } from '@/lib/zonas'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Mientras la web se termina, el mapa del sitio va vacío o solo con las guías
  if (!INDEXAR_GUIAS) return []
  const guias: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/guias`, changeFrequency: 'monthly', priority: 0.6 },
    ...GUIAS.map((g) => ({ url: `${SITE_URL}/guias/${g.slug}`, lastModified: new Date(g.revisada), changeFrequency: 'monthly' as const, priority: 0.7 })),
  ]
  if (!INDEXAR) return guias
  const properties = (await listActiveProperties()).filter((p) => !esDemo(p.slug))
  // Solo zonas y zona+tipo que tienen publicaciones (las vacías no se indexan)
  const zonas: MetadataRoute.Sitemap = []
  for (const d of new Set([...DISTRITOS_ICA, ...properties.map((p) => p.district)])) {
    const deZona = properties.filter((p) => p.district === d)
    if (!deZona.length) continue
    zonas.push({ url: `${SITE_URL}/ica/${slugZona(d)}`, changeFrequency: 'daily', priority: 0.8 })
    for (const t of TIPOS_ZONA) {
      for (const o of ['venta', 'alquiler'] as const) {
        if (deZona.some((p) => p.propertyType === t.v && esOperacion(p, o))) zonas.push({ url: `${SITE_URL}/ica/${slugZona(d)}/${slugTipo(t, o)}`, changeFrequency: 'daily', priority: 0.8 })
      }
    }
  }
  return [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/propiedades`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/ica`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/ica/mapa`, changeFrequency: 'weekly', priority: 0.6 },
    ...(properties.filter((p) => (p.operationType || 'venta') === 'venta').length >= 10 ? [{ url: `${SITE_URL}/ica/precio-m2`, changeFrequency: 'weekly' as const, priority: 0.8 }] : []),
    ...guias,
    { url: `${SITE_URL}/publica`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/terminos`, changeFrequency: 'yearly', priority: 0.2 },
    ...zonas,
    ...properties.map((p) => ({
      url: `${SITE_URL}/propiedades/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
      changeFrequency: 'weekly' as const,
      priority: p.estado === 'vendida' ? 0.3 : 0.7,
    })),
  ]
}
