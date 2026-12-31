import { DISTRITOS_ICA } from '@/lib/ica-geo'
import { aSlug } from '@/lib/property-utils'
import type { Property } from '@/stores/property-store'

// URL de cada distrito: /ica/pueblo-nuevo, /ica/la-tinguina
export const slugZona = aSlug
export { DISTRITOS_ICA }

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

const vigente = (p: Property) => p.estado !== 'vendida'

// Precio por m² de lo publicado EN VENTA (precio pedido, no de cierre). Sin alquileres ni vendidas
export function resumenM2(lista: Property[]) {
  const m2 = lista.filter((p) => vigente(p) && esOperacion(p, 'venta') && p.price > 0 && p.areaTotal > 0).map((p) => p.price / p.areaTotal)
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
  const v = lista.filter((p) => vigente(p) && esOperacion(p, 'alquiler') && p.price > 0).map((p) => p.price)
  if (!v.length) return null
  return { n: v.length, prom: Math.round(v.reduce((a, b) => a + b, 0) / v.length), min: Math.min(...v), max: Math.max(...v) }
}

// Una sola cifra por zona sin mezclar tipos: la del tipo más publicado en venta
// (un terreno y un departamento no se comparan por m²)
export function m2Principal(lista: Property[]) {
  const porTipo = TIPOS_ZONA
    .map((tipo) => ({ tipo, r: resumenM2(lista.filter((p) => p.propertyType === tipo.v)) }))
    .filter((x): x is { tipo: TipoZona; r: NonNullable<ReturnType<typeof resumenM2>> } => x.r !== null)
    .sort((a, b) => b.r.n - a.r.n)
  return porTipo[0] ?? null
}
