import { unstable_cache } from 'next/cache'

// Datos de OpenStreetMap (Overpass) para todo el departamento de Ica
const AREA = 'area["ISO3166-2"="PE-ICA"]->.ica;'
const CONSULTA = `[out:json][timeout:60];${AREA}
(
  nwr["amenity"~"^(university|college)$"](area.ica);
)->.uni;
(
  nwr["shop"~"^(mall|supermarket|department_store)$"](area.ica);
  nwr["amenity"="marketplace"](area.ica);
)->.com;
way["highway"~"^(motorway|trunk|primary)$"](area.ica)->.vias;
.uni out center tags;
.com out center tags;
.vias out geom tags;`

const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']

export type Elemento = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  geometry?: { lat: number; lon: number }[]
  tags?: Record<string, string>
}

export async function leerOSM(): Promise<Elemento[] | null> {
  for (const url of SERVIDORES) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: new URLSearchParams({ data: CONSULTA }),
        headers: { 'User-Agent': 'MiPropiedad.pe mapa de Ica' },
        next: { revalidate: 86400 },
      })
      if (res.ok) return ((await res.json()) as { elements: Elemento[] }).elements
    } catch { /* prueba el siguiente */ }
  }
  return null
}

export type Lugar = { nombre: string; tipo: 'universidad' | 'comercio'; lat: number; lon: number }

// Solo universidades y comercio (sin carreteras), guardado 1 día
export const lugaresIca = unstable_cache(
  async (): Promise<{ fecha: string; lugares: Lugar[] }> => {
    const els = await leerOSM()
    // Si OpenStreetMap no responde se lanza error: así el fallo NO queda guardado 1 día
    if (!els) throw new Error('OpenStreetMap no respondió')
    const lugares: Lugar[] = []
    for (const e of els) {
      const t = e.tags ?? {}
      const lat = e.lat ?? e.center?.lat
      const lon = e.lon ?? e.center?.lon
      if (t.highway || !t.name || lat == null || lon == null) continue
      lugares.push({ nombre: t.name, tipo: t.amenity === 'university' || t.amenity === 'college' ? 'universidad' : 'comercio', lat, lon })
    }
    return { fecha: new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' }), lugares }
  },
  ['osm-lugares-ica-v2'],
  { revalidate: 86400 },
)

// Distancia en línea recta, en km
export function km(a: [number, number], b: [number, number]) {
  const R = 6371, rad = Math.PI / 180
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
