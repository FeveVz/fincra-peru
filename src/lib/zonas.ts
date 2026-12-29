import { CENTRO_DISTRITO } from '@/lib/ica-geo'
import type { Property } from '@/stores/property-store'

// URL de cada distrito: /ica/pueblo-nuevo, /ica/la-tinguina
export function slugZona(nombre: string) {
  return nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export const DISTRITOS_ICA = Object.keys(CENTRO_DISTRITO).sort((a, b) => a.localeCompare(b, 'es'))

// Busca el distrito por su URL entre los del departamento y los que tengan propiedades
export function distritoDeSlug(slug: string, lista: Property[]): string | null {
  const nombres = new Set([...DISTRITOS_ICA, ...lista.map((p) => p.district)])
  for (const n of nombres) if (n && slugZona(n) === slug) return n
  return null
}

export const TIPOS_ZONA = [
  { v: 'terreno', slug: 'terrenos', plural: 'Terrenos', uno: 'terreno', varios: 'terrenos', f: false },
  { v: 'casa', slug: 'casas', plural: 'Casas', uno: 'casa', varios: 'casas', f: true },
  { v: 'departamento', slug: 'departamentos', plural: 'Departamentos', uno: 'departamento', varios: 'departamentos', f: false },
  { v: 'local_comercial', slug: 'locales', plural: 'Locales', uno: 'local', varios: 'locales', f: false },
] as const
export type TipoZona = (typeof TIPOS_ZONA)[number]
export type Operacion = 'venta' | 'alquiler'
export const esOperacion = (p: Property, o: Operacion) => (p.operationType || 'venta') === o

// URL del tipo: /terrenos (venta) y /terrenos-en-alquiler
export const slugTipo = (t: TipoZona, o: Operacion) => (o === 'alquiler' ? `${t.slug}-en-alquiler` : t.slug)
export function tipoDeSlug(s: string): { tipo: TipoZona; operacion: Operacion } | null {
  const alquiler = s.endsWith('-en-alquiler')
  const tipo = TIPOS_ZONA.find((t) => t.slug === s.replace(/-en-alquiler$/, ''))
  return tipo ? { tipo, operacion: alquiler ? 'alquiler' : 'venta' } : null
}

// Precio por m² de lo publicado EN VENTA (precio pedido, no de cierre)
export function resumenM2(lista: Property[]) {
  const m2 = lista.filter((p) => esOperacion(p, 'venta') && p.price > 0 && p.areaTotal > 0).map((p) => p.price / p.areaTotal)
  if (!m2.length) return null
  return {
    n: m2.length,
    prom: Math.round(m2.reduce((a, b) => a + b, 0) / m2.length),
    min: Math.round(Math.min(...m2)),
    max: Math.round(Math.max(...m2)),
  }
}

// Alquiler mensual promedio de lo publicado
export function resumenAlquiler(lista: Property[]) {
  const v = lista.filter((p) => esOperacion(p, 'alquiler') && p.price > 0).map((p) => p.price)
  if (!v.length) return null
  return { n: v.length, prom: Math.round(v.reduce((a, b) => a + b, 0) / v.length), min: Math.min(...v), max: Math.max(...v) }
}
