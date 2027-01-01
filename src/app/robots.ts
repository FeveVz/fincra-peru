import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/properties-server'
import { INDEXAR_GUIAS } from '@/lib/indexar'

// Se deja pasar a los buscadores para que lean el «noindex» de cada página.
// Bloquearlos aquí haría que Google no vea esa orden.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    // El mapa del sitio se anuncia solo cuando la web, o solo las guías, se abre a Google
    ...(INDEXAR_GUIAS ? { sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL } : {}),
  }
}
