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
  { v: 'terreno', slug: 'terrenos', plural: 'Terrenos', uno: 'terreno', varios: 'terrenos' },
  { v: 'casa', slug: 'casas', plural: 'Casas', uno: 'casa', varios: 'casas' },
  { v: 'departamento', slug: 'departamentos', plural: 'Departamentos', uno: 'departamento', varios: 'departamentos' },
  { v: 'local_comercial', slug: 'locales', plural: 'Locales', uno: 'local', varios: 'locales' },
] as const
export type TipoZona = (typeof TIPOS_ZONA)[number]
export const tipoDeSlug = (s: string) => TIPOS_ZONA.find((t) => t.slug === s) ?? null

// Precio por m² de lo publicado (precio pedido, no de cierre)
export function resumenM2(lista: Property[]) {
  const m2 = lista.filter((p) => p.price > 0 && p.areaTotal > 0).map((p) => p.price / p.areaTotal)
  if (!m2.length) return null
  return {
    n: m2.length,
    prom: Math.round(m2.reduce((a, b) => a + b, 0) / m2.length),
    min: Math.round(Math.min(...m2)),
    max: Math.round(Math.max(...m2)),
  }
}
