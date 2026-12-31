import { aSlug } from '@/lib/property-utils'

// Lo que manda el panel (camelCase, casi todo texto) → fila de la tabla «properties».
// Solo convierte los campos que llegan: sirve para crear y para editar una parte.

const TEXTO = ['title', 'description', 'operationType', 'propertyType', 'department', 'province', 'district', 'statusLegal', 'estado'] as const
const TEXTO_OPCIONAL = ['address', 'zone', 'zonificacion', 'papelesRevisadosEn', 'cargasLegales', 'certificadoBusqueda', 'materialConstruccion', 'imageUrl', 'kuulaUrl', 'droneVideoUrl'] as const
const NUMERO = ['latitude', 'longitude', 'areaTotal', 'areaBuilt', 'areaFront', 'fondo', 'price', 'impuestoPredial', 'comparisonMarket'] as const
const ENTERO = ['trustScore', 'dormitorios', 'banos', 'estacionamiento', 'pisos', 'anoConstruccion'] as const
const JSON_TEXTO = { urbanServices: '{}', imageGallery: '[]', features: '[]' } as const
const SI_NO = ['featured', 'active'] as const

const snake = (k: string) => k.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`)

function numero(v: unknown): number | null {
  if (v === null || v === undefined || String(v).trim() === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export function aFila(body: Record<string, unknown>): Record<string, unknown> {
  const fila: Record<string, unknown> = {}
  for (const k of TEXTO) if (body[k] !== undefined) fila[snake(k)] = String(body[k] ?? '').trim()
  for (const k of TEXTO_OPCIONAL) if (body[k] !== undefined) fila[snake(k)] = String(body[k] ?? '').trim() || null
  for (const k of NUMERO) if (body[k] !== undefined) fila[snake(k)] = numero(body[k])
  for (const k of ENTERO) {
    if (body[k] === undefined) continue
    const n = numero(body[k])
    fila[snake(k)] = n === null ? null : Math.round(n)
  }
  for (const [k, vacio] of Object.entries(JSON_TEXTO)) if (body[k] !== undefined) fila[snake(k)] = body[k] || vacio
  for (const k of SI_NO) if (body[k] !== undefined) fila[k] = Boolean(body[k])
  // Dirección web: siempre limpia y nunca vacía
  const slug = aSlug(String(body.slug ?? ''))
  if (slug) fila.slug = slug
  if ('trust_score' in fila) fila.trust_score = Math.min(100, Math.max(1, (fila.trust_score as number | null) ?? 50))
  return fila
}

// Lo mínimo para publicar. Devuelve el mensaje para la persona, o null si está bien
export function errorEnFila(fila: Record<string, unknown>, nueva: boolean): string | null {
  const falta = (k: string) => (nueva || k in fila) && !fila[k]
  if (falta('title')) return 'Falta el título'
  if (falta('property_type')) return 'Falta el tipo de propiedad'
  if (falta('district')) return 'Falta el distrito'
  const positivo = (k: string) => !(nueva || k in fila) || Number(fila[k]) > 0
  if (!positivo('area_total')) return 'El área debe ser un número mayor que 0'
  if (!positivo('price')) return 'El precio debe ser un número mayor que 0'
  return null
}
