import { after } from 'next/server'
import { unstable_cache } from 'next/cache'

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
  for (const url of SERVIDORES) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: new URLSearchParams({ data: AREA + consulta }),
        headers: { 'User-Agent': 'mapa-ica/1.0' },
        cache: 'no-store',
        signal: AbortSignal.timeout(25000),
      })
      if (!res.ok) continue
      const { elements } = (await res.json()) as { elements: Elemento[] }
      if (elements.length) return elements
    } catch { /* prueba el siguiente */ }
  }
  // Se lanza el error para que el fallo NO quede guardado todo el día
  throw new Error('OpenStreetMap no respondió')
}

const hoyLargo = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' })
// 5 decimales (~1 m) para que pese menos
const r = (n: number) => Math.round(n * 1e5) / 1e5

export type Lugar = { nombre: string; tipo: 'universidad' | 'comercio'; lat: number; lon: number }

// Universidades, institutos y comercio
export const lugaresIca = unstable_cache(
  async (): Promise<{ fecha: string; lugares: Lugar[] }> => {
    const elementos = await consultar(`(
      nwr["amenity"~"^(university|college|marketplace)$"](area.ica);
      nwr["shop"~"^(mall|supermarket|department_store)$"](area.ica);
    );out center tags;`)
    const lugares: Lugar[] = []
    for (const e of elementos) {
      const t = e.tags ?? {}
      const lat = e.lat ?? e.center?.lat
      const lon = e.lon ?? e.center?.lon
      if (!t.name || lat == null || lon == null) continue
      lugares.push({ nombre: t.name, tipo: t.amenity === 'university' || t.amenity === 'college' ? 'universidad' : 'comercio', lat: r(lat), lon: r(lon) })
    }
    return { fecha: hoyLargo(), lugares }
  },
  ['osm-lugares-ica-v3'],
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

// Distancia en línea recta, en km
export function km(a: [number, number], b: [number, number]) {
  const R = 6371, rad = Math.PI / 180
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
