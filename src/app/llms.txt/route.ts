import { SITE_URL } from '@/lib/properties-server'
import { GUIAS } from '@/content/guias'

// Resumen del sitio para asistentes de IA (https://llmstxt.org)
export function GET() {
  const texto = `# MiPropiedad.pe

> Portal inmobiliario del departamento de Ica, Perú. Terrenos, casas, departamentos y locales en venta y en alquiler, con ficha técnica, estado legal, precio por m² y qué hay cerca. Los datos llevan fuente y fecha.

- Precio por m²: es el precio pedido por el vendedor en las publicaciones en venta, por tipo de propiedad. No es el precio final de venta.
- Lugares cercanos (universidades, comercio, carreteras): OpenStreetMap.
- No publicamos promesas de plusvalía.

## Zonas
- [Propiedades en Ica por distrito](${SITE_URL}/ica): una página por distrito y por tipo, en venta y en alquiler.
- [Precio por m² en Ica por distrito y tipo](${SITE_URL}/ica/precio-m2)
- [Mapa de Ica](${SITE_URL}/ica/mapa): centros comerciales, salud, universidades, colegios, turismo, carreteras y propiedades, con distancias.

## Propiedades
- [Todas las propiedades](${SITE_URL}/propiedades)

## Guías
${GUIAS.map((g) => `- [${g.titulo}](${SITE_URL}/guias/${g.slug}): ${g.descripcion}`).join('\n')}

## Contacto
- [Publica tu propiedad](${SITE_URL}/publica)
`
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
