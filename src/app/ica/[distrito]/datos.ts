import type { Metadata } from 'next'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { lugaresIca } from '@/lib/capas-osm'
import { INDEXAR } from '@/lib/indexar'
import { distritoDeSlug, resumenM2, slugZona, type TipoZona } from '@/lib/zonas'
import { cercaDe, preguntasZona } from '@/components/zona/pagina-zona'

const hoy = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' })

export async function datosZona(slugDistrito: string, tipo: TipoZona | null) {
  const todas = await listActiveProperties()
  const distrito = distritoDeSlug(slugDistrito, todas)
  if (!distrito) return null
  const lista = todas.filter((p) => p.district === distrito && (!tipo || p.propertyType === tipo.v))
  const osm = await lugaresIca().catch(() => null)
  const cerca = cercaDe(distrito, osm)
  const preguntas = preguntasZona(distrito, tipo, lista, cerca, hoy())
  return { distrito, tipo, lista, todas, cerca, preguntas }
}

export function metaZona(d: NonNullable<Awaited<ReturnType<typeof datosZona>>>): Metadata {
  const { distrito, tipo, lista } = d
  const n = lista.length
  const que = tipo ? tipo.plural : 'Propiedades'
  const queN = n === 1 ? (tipo ? tipo.uno : 'propiedad') : que.toLowerCase()
  const title = `${n ? `${n} ${queN}` : que} en venta en ${distrito}, Ica | MiPropiedad.pe`
  const r = tipo ? resumenM2(lista) : null
  const description = n
    ? `${n} ${n === 1 ? (tipo ? tipo.uno : 'propiedad') : tipo ? tipo.varios : 'propiedades'} en venta en ${distrito}, Ica, con ficha técnica y estado legal.${r ? ` Precio promedio pedido: S/ ${r.prom.toLocaleString('es-PE')} por m².` : ''} Qué hay cerca y preguntas frecuentes.`
    : `${que} en venta en ${distrito}, Ica: qué hay cerca (universidades y comercio) y aviso cuando se publique uno nuevo.`
  const url = `${SITE_URL}/ica/${slugZona(distrito)}${tipo ? `/${tipo.slug}` : ''}`
  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    description,
    alternates: { canonical: url },
    // Página sin publicaciones = página vacía para Google: no se indexa
    robots: { index: INDEXAR && n > 0, follow: true },
    openGraph: { title, description, url, type: 'website', locale: 'es_PE', siteName: 'MiPropiedad.pe' },
  }
}
