import type { MetadataRoute } from 'next'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await listActiveProperties()
  return [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/propiedades`, changeFrequency: 'daily', priority: 0.9 },
    ...properties.map((p) => ({
      url: `${SITE_URL}/propiedades/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
      changeFrequency: 'weekly' as const,
      priority: p.estado === 'vendida' ? 0.3 : 0.8,
    })),
  ]
}
