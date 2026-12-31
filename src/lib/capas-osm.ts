import { after } from 'next/server'
import { unstable_cache } from 'next/cache'
import { km } from '@/lib/distancias'
import { tipoDe, type TipoLugar } from '@/lib/lugares-nombres'
import { TURISMO_ICA } from '@/content/turismo-ica'
import copia from '@/content/osm-ica.json'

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

export type { TipoLugar }
export type Lugar = { nombre: string; tipo: TipoLugar; lat: number; lon: number }

const normal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// Todo lo que el mapa muestra como punto
const lugaresVivos = unstable_cache(
  async (): Promise<{ fecha: string; lugares: Lugar[] }> => {
    const elementos = await consultar(`(
      nwr["amenity"~"^(university|college|marketplace|hospital|clinic|school)$"]["name"](area.ica);
      nwr["healthcare"~"^(hospital|clinic|centre)$"]["name"](area.ica);
      nwr["shop"~"^(mall|supermarket|department_store)$"]["name"](area.ica);
      nwr["place"="square"]["name"](area.ica);
      nwr["leisure"="park"]["name"~"^(Plaza|Plazuela)",i](area.ica);
    );out center tags;`)
    const lugares: Lugar[] = TURISMO_ICA.map((t) => ({ ...t, tipo: 'turismo' as const }))
    const vistos = new Map<string, [number, number][]>()
    for (const e of elementos) {
      const t = e.tags ?? {}
      const lat = e.lat ?? e.center?.lat
      const lon = e.lon ?? e.center?.lon
      const tipo = tipoDe(t)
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
  ['osm-lugares-ica-v5'],
  { revalidate: UN_DIA },
)

// Si OpenStreetMap falla o demora, se usa la última copia guardada en el código (con su fecha a la vista)
// y la consulta termina por detrás para la siguiente visita.
const conCopia = <T,>(vivos: () => Promise<T>, guardado: T) => async (esperaMs = 8000): Promise<T> => {
  const consulta = vivos().catch((e) => { console.error('[osm]', e instanceof Error ? e.message : e); return guardado })
  after(() => consulta)
  return Promise.race([consulta, new Promise<T>((ok) => setTimeout(() => ok(guardado), esperaMs))])
}

export const lugaresIca = conCopia(lugaresVivos, { fecha: copia.fecha, lugares: copia.lugares as Lugar[] })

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

const carreterasVivas = unstable_cache(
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

export const carreterasIca = conCopia(carreterasVivas, copia.vias as Via[])
