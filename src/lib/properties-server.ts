import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { supabase } from '@/lib/supabase'
import type { Property } from '@/stores/property-store'

export const SITE_URL = 'https://mipropiedad.pe'

// Las propiedades publicadas se guardan en caché: la web no consulta la base en cada visita.
// El panel la renueva al instante al guardar (revalidateTag); lo que se cambie a mano en Supabase tarda hasta 1 minuto.
export const TAG_PROPIEDADES = 'propiedades'

// Una vendida se muestra 90 días con su sello; después sale de la web
const DIAS_VENDIDA = 90
export function vendidaVencida(p: Property): boolean {
  if (p.estado !== 'vendida' || !p.vendidaEn) return false
  return Date.now() - new Date(p.vendidaEn).getTime() > DIAS_VENDIDA * 864e5
}

// Convierte una fila de Supabase (snake_case) al formato de la web (camelCase)
export function toCamel(row: Record<string, unknown>): Property {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    out[key.replace(/_([a-z])/g, (_, l) => l.toUpperCase())] = value
  }
  if (!out.estado) out.estado = 'disponible'
  return out as unknown as Property
}

// Si la base falla se lanza el error: así la web muestra «inténtalo de nuevo» y no «ya no está publicada»
const activas = cache(
  unstable_cache(
    async (): Promise<Property[]> => {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('active', true)
        .order('created_at', { ascending: false })
      if (error) throw new Error(`Supabase: ${error.message}`)
      return (data as Record<string, unknown>[]).map(toCamel)
    },
    ['propiedades-activas'],
    { revalidate: 60, tags: [TAG_PROPIEDADES] },
  ),
)

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  return (await activas()).find((p) => p.slug === slug) ?? null
}

export async function listActiveProperties(): Promise<Property[]> {
  return (await activas()).filter((p) => !vendidaVencida(p))
}
