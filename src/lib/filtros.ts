import type { Property } from '@/stores/property-store'

export interface Filtros {
  q: string
  distrito: string
  tipo: string
  operacion: string
  legal: string
  precio: number | null
  orden: string
}

export const ORDENES = [
  { v: 'papeles', t: 'Papeles revisados primero' },
  { v: 'recientes', t: 'Más recientes' },
  { v: 'price_asc', t: 'Precio: menor a mayor' },
  { v: 'price_desc', t: 'Precio: mayor a menor' },
  { v: 'bajo_zona', t: 'Bajo el precio de su zona' },
]

export const FILTROS_VACIOS: Filtros = { q: '', distrito: 'all', tipo: 'all', operacion: 'all', legal: 'all', precio: null, orden: 'papeles' }

// Los filtros viajan en la URL de /propiedades: se pueden compartir
type Parametros = { get: (k: string) => string | null }
export function leerFiltros(params: Parametros): Filtros {
  const texto = (k: string, vacio: string) => params.get(k) || vacio
  const orden = texto('orden', 'papeles')
  const precio = Number(params.get('precio'))
  return {
    q: texto('q', ''),
    distrito: texto('distrito', 'all'),
    tipo: texto('tipo', 'all'),
    operacion: texto('operacion', 'all'),
    legal: texto('legal', 'all'),
    precio: precio > 0 ? precio : null,
    orden: ORDENES.some((o) => o.v === orden) ? orden : 'papeles',
  }
}

// Escribe los filtros sobre los parámetros que ya había (así no se pierde de qué anuncio vino)
export function escribirFiltros(f: Filtros, actuales: string): string {
  const params = new URLSearchParams(actuales)
  for (const k of Object.keys(FILTROS_VACIOS) as (keyof Filtros)[]) {
    if (f[k] && f[k] !== FILTROS_VACIOS[k]) params.set(k, String(f[k]))
    else params.delete(k)
  }
  return params.toString()
}

export const hayFiltros = (f: Filtros) =>
  (Object.keys(FILTROS_VACIOS) as (keyof Filtros)[]).some((k) => k !== 'orden' && f[k] !== FILTROS_VACIOS[k])

const normal = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const fecha = (p: Property) => new Date(p.createdAt).getTime()

const puntaje = (p: Property) => (p.papelesRevisadosEn ? p.trustScore : 0)

const COMPARAR: Record<string, (a: Property, b: Property) => number> = {
  // El puntaje solo cuenta si alguien revisó los papeles
  papeles: (a, b) => puntaje(b) - puntaje(a) || fecha(b) - fecha(a),
  recientes: (a, b) => fecha(b) - fecha(a),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  // Diferencia con su zona: −8 % va antes que +5 %; las que no tienen el dato, al final
  bajo_zona: (a, b) => (a.comparisonMarket ?? Infinity) - (b.comparisonMarket ?? Infinity) || 0,
}

// Lo que se elige con listas y botones (sin el texto). Lo usan /propiedades y el mapa
type Filtrable = Pick<Property, 'district' | 'propertyType' | 'operationType' | 'statusLegal' | 'price'>
export const cumple = (p: Filtrable, f: Filtros) =>
  (f.distrito === 'all' || p.district === f.distrito) &&
  (f.tipo === 'all' || p.propertyType === f.tipo) &&
  (f.operacion === 'all' || (p.operationType || 'venta') === f.operacion) &&
  (f.legal === 'all' || p.statusLegal === f.legal) &&
  (!f.precio || p.price <= f.precio)

export function aplicarFiltros(lista: Property[], f: Filtros): Property[] {
  // Cada palabra debe aparecer en algún dato (ej. «terreno pueblo nuevo»)
  const palabras = normal(f.q).split(/\s+/).filter(Boolean)
  const vendida = (p: Property) => (p.estado === 'vendida' ? 1 : 0)
  return lista
    .filter((p) => cumple(p, f))
    .filter((p) => {
      if (!palabras.length) return true
      const texto = normal([p.title, p.description, p.district, p.province, p.zone ?? '', p.address ?? '', p.propertyType.replace('_', ' ')].join(' '))
      return palabras.every((w) => texto.includes(w))
    })
    // Las vendidas van al final (se muestran como referencia, no como oferta)
    .sort((a, b) => vendida(a) - vendida(b) || COMPARAR[f.orden](a, b))
}
