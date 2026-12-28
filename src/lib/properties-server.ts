import { supabase } from '@/lib/supabase'
import type { Property } from '@/stores/property-store'

export const SITE_URL = 'https://mipropiedad.pe'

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

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('slug', slug)
      .eq('active', true)
      .maybeSingle()
    if (error || !data) return null
    return toCamel(data as Record<string, unknown>)
  } catch {
    return null
  }
}

export async function listActiveProperties(): Promise<Property[]> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })
    if (error || !data) return []
    return (data as Record<string, unknown>[]).map(toCamel).filter((p) => !vendidaVencida(p))
  } catch {
    return []
  }
}
