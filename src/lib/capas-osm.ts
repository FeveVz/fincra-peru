import { after } from 'next/server'
import { unstable_cache } from 'next/cache'
import { km } from '@/lib/distancias'

// Datos de OpenStreetMap (Overpass) para todo el departamento de Ica.
// Se guardan 1 día, ya resumidos: la respuesta completa pesa casi 3 MB y no entra en la caché.
const UN_DIA = 86400
const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
const AREA = '[out:json][timeout:25];area["ISO3166-2"="PE-ICA"]->.ica;'

type Elemento = {
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  geometry?: { lat: number; lon: number }[]
  tags?: Record<string, string>
}

async function consultar(consulta: string): Promise<Elemento[]> {
  const fallos: string[] = []
  for (const url of SERVIDORES) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: new URLSearchParams({ data: AREA + consulta }),
        headers: { 'User-Agent': 'mapa-ica/1.0' },
        cache: 'no-store',
        signal: AbortSignal.timeout(25000),
      })
      if (!res.ok) { fallos.push(`${res.status}`); continue }
      const { elements, remark } = (await res.json()) as { elements: Elemento[]; remark?: string }
      if (elements.length) return elements
      fallos.push(remark ?? 'sin datos')
    } catch (e) { fallos.push(e instanceof Error ? e.name : 'error') /* prueba el siguiente */ }
  }
  // Se lanza el error para que el fallo NO quede guardado todo el día
  throw new Error(`OpenStreetMap no respondió (${fallos.join(', ')})`)
}

const hoyLargo = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' })
// 5 decimales (~1 m) para que pese menos
const r = (n: number) => Math.round(n * 1e5) / 1e5

// Qué es cada lugar. Los centros comerciales van aparte de las tiendas y mercados sueltos
export type TipoLugar = 'universidad' | 'centro_comercial' | 'comercio' | 'salud' | 'colegio' | 'turismo' | 'plaza'
export type Lugar = { nombre: string; tipo: TipoLugar; lat: number; lon: number }

const ES_CC = /^(centro comercial|c\.? ?c\.? |mega ?plaza|plaza center|.*shopping)/i

function tipoDe(t: Record<string, string>): TipoLugar | null {
  if (t.amenity === 'university' || t.amenity === 'college') return 'universidad'
  if (t.amenity === 'hospital' || t.amenity === 'clinic' || /^(hospital|clinic|centre)$/.test(t.healthcare ?? '')) return 'salud'
  if (t.amenity === 'school') return 'colegio'
  if (t.shop === 'mall' || (t.shop && ES_CC.test(t.name))) return /^mercado/i.test(t.name) ? 'comercio' : 'centro_comercial'
  if (t.amenity === 'marketplace' || t.shop === 'supermarket' || t.shop === 'department_store') return ES_CC.test(t.name) ? 'centro_comercial' : 'comercio'
  if (t.place === 'square' || (t.leisure === 'park' && /^(plaza|plazuela)/i.test(t.name))) return 'plaza'
  if (t.tourism || t.craft === 'winery' || t.natural === 'beach' || t.leisure === 'nature_reserve' || t.historic) return 'turismo'
  return null
}

const normal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// Todo lo que el mapa muestra como punto
export const lugaresIca = unstable_cache(
  async (): Promise<{ fecha: string; lugares: Lugar[] }> => {
    const elementos = await consultar(`(
      nwr["amenity"~"^(university|college|marketplace|hospital|clinic|school)$"]["name"](area.ica);
      nwr["healthcare"~"^(hospital|clinic|centre)$"]["name"](area.ica);
      nwr["shop"~"^(mall|supermarket|department_store)$"]["name"](area.ica);
      nwr["tourism"~"^(attraction|museum|viewpoint|theme_park|zoo)$"]["name"](area.ica);
      nwr["craft"="winery"]["name"](area.ica);
      nwr["natural"="beach"]["name"](area.ica);
      nwr["leisure"="nature_reserve"]["name"](area.ica);
      nwr["historic"="archaeological_site"]["name"](area.ica);
      nwr["place"="square"]["name"](area.ica);
      nwr["leisure"="park"]["name"~"^(Plaza|Plazuela)",i](area.ica);
    );out center tags;`)
    const lugares: Lugar[] = []
    const vistos = new Map<string, [number, number][]>()
    for (const e of elementos) {
      const t = e.tags ?? {}
      const lat = e.lat ?? e.center?.lat
      const lon = e.lon ?? e.center?.lon
      const tipo = t.name ? tipoDe(t) : null
      if (!tipo || lat == null || lon == null) continue
      // OpenStreetMap a veces tiene el mismo lugar dos veces (punto y edificio)
      const clave = `${tipo}|${normal(t.name)}`
      const otros = vistos.get(clave) ?? []
      if (otros.some((o) => km(o, [lon, lat]) < 0.2)) continue
      vistos.set(clave, [...otros, [lon, lat]])
      lugares.push({ nombre: t.name, tipo, lat: r(lat), lon: r(lon) })
    }
    return { fecha: hoyLargo(), lugares }
  },
  ['osm-lugares-ica-v4'],
  { revalidate: UN_DIA },
)

// Para las páginas de zona: si OpenStreetMap demora, la página sale igual (sin «qué hay cerca»)
// y la consulta termina por detrás para la siguiente visita.
export async function lugaresIcaPronto(esperaMs = 4000) {
  const consulta = lugaresIca().catch(() => null)
  after(() => consulta)
  return Promise.race([consulta, new Promise<null>((ok) => setTimeout(() => ok(null), esperaMs))])
}

export type Via = { nombre: string; puntos: [number, number][] }

// Simplifica la línea (Douglas-Peucker, ~40 m)
function simplificar(pts: [number, number][], tol = 0.0004): [number, number][] {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]]
  const dx = b[0] - a[0], dy = b[1] - a[1]
  let max = 0, idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i]
    const d = Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / (Math.hypot(dx, dy) || 1e-12)
    if (d > max) { max = d; idx = i }
  }
  if (max <= tol) return [a, b]
  return [...simplificar(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplificar(pts.slice(idx), tol)]
}

export const carreterasIca = unstable_cache(
  async (): Promise<Via[]> => {
    const elementos = await consultar('way["highway"~"^(motorway|trunk|primary)$"](area.ica);out geom tags;')
    return elementos
      .filter((e) => e.geometry)
      .map((e) => {
        const t = e.tags ?? {}
        return {
          nombre: [t.ref, t.name].filter(Boolean).join(' · '),
          puntos: simplificar(e.geometry!.map((g): [number, number] => [r(g.lon), r(g.lat)])),
        }
      })
  },
  ['osm-carreteras-ica-v1'],
  { revalidate: UN_DIA },
)
