import type { Metadata } from 'next'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { lugaresIcaPronto } from '@/lib/capas-osm'
import { INDEXAR } from '@/lib/indexar'
import { distritoDeSlug, esOperacion, resumenAlquiler, resumenM2, slugTipo, slugZona, type Operacion, type TipoZona } from '@/lib/zonas'
import { cercaDe, preguntasZona } from '@/components/zona/pagina-zona'

const hoy = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' })

export async function datosZona(slugDistrito: string, tipo: TipoZona | null, operacion: Operacion | null = null) {
  const todas = await listActiveProperties()
  const distrito = distritoDeSlug(slugDistrito, todas)
  if (!distrito) return null
  const lista = todas.filter((p) => p.district === distrito && (!tipo || p.propertyType === tipo.v) && (!operacion || esOperacion(p, operacion)))
  const osm = await lugaresIcaPronto()
  const cerca = cercaDe(distrito, osm)
  const preguntas = preguntasZona(distrito, tipo, operacion, lista, cerca, hoy())
  return { distrito, tipo, operacion, lista, todas, cerca, preguntas }
}

export function metaZona(d: NonNullable<Awaited<ReturnType<typeof datosZona>>>): Metadata {
  const { distrito, tipo, operacion, lista } = d
  const n = lista.length
  const op = operacion === 'alquiler' ? 'en alquiler' : operacion === 'venta' ? 'en venta' : 'en venta y alquiler'
  const que = n === 1 ? (tipo ? tipo.uno : 'propiedad') : tipo ? tipo.varios : 'propiedades'
  const base = `${que} ${op} en ${distrito}, Ica`
  const title = `${n ? `${n} ${base}` : base.charAt(0).toUpperCase() + base.slice(1)} | MiPropiedad.pe`
  const r = operacion === 'venta' ? resumenM2(lista) : null
  const ra = operacion === 'alquiler' ? resumenAlquiler(lista) : null
  const precio = r ? ` Precio promedio pedido: S/ ${r.prom.toLocaleString('es-PE')} por m².` : ra ? ` Alquiler promedio pedido: S/ ${ra.prom.toLocaleString('es-PE')} al mes.` : ''
  const description = n
    ? `${n} ${base}, con ficha técnica y estado legal.${precio} Qué hay cerca y preguntas frecuentes.`
    : `${base.charAt(0).toUpperCase() + base.slice(1)}: qué hay cerca (universidades y comercio) y alerta gratis cuando se publique uno nuevo.`
  const url = `${SITE_URL}/ica/${slugZona(distrito)}${tipo && operacion ? `/${slugTipo(tipo, operacion)}` : ''}`
  return {
    title,
    description,
    alternates: { canonical: url },
    // Página sin publicaciones = página vacía para Google: no se indexa
    robots: { index: INDEXAR && n > 0, follow: true },
    openGraph: { title, description, url, type: 'website', locale: 'es_PE', siteName: 'MiPropiedad.pe', images: [`${SITE_URL}/og.jpg`] },
  }
}
