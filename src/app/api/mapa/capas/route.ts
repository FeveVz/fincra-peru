import { NextResponse } from 'next/server'

// Capas del mapa de Ica desde OpenStreetMap (Overpass). Se guarda 1 día en caché.
export const revalidate = 86400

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

type Elemento = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  geometry?: { lat: number; lon: number }[]
  tags?: Record<string, string>
}

function punto(e: Elemento, capa: string) {
  const lat = e.lat ?? e.center?.lat
  const lon = e.lon ?? e.center?.lon
  if (lat == null || lon == null) return null
  return {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [r(lon), r(lat)] },
    properties: { nombre: e.tags?.name ?? '' },
  }
}

// Simplifica la línea (Douglas-Peucker, ~40 m): la capa pasa de ~1 MB a una fracción
function simplificar(pts: number[][], tol = 0.0004): number[][] {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]]
  let max = 0, idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const d = Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / (Math.hypot(dx, dy) || 1e-12)
    if (d > max) { max = d; idx = i }
  }
  if (max <= tol) return [a, b]
  return [...simplificar(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplificar(pts.slice(idx), tol)]
}

// Redondea a 5 decimales (~1 m) para que el archivo pese menos
const r = (n: number) => Math.round(n * 1e5) / 1e5

export async function GET() {
  let datos: { elements: Elemento[] } | null = null
  for (const url of SERVIDORES) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: new URLSearchParams({ data: CONSULTA }),
        headers: { 'User-Agent': 'MiPropiedad.pe mapa de Ica' },
        next: { revalidate: 86400 },
      })
      if (res.ok) { datos = await res.json(); break }
    } catch { /* prueba el siguiente */ }
  }
  if (!datos) return NextResponse.json({ error: 'No se pudo leer OpenStreetMap' }, { status: 502 })

  const universidades: unknown[] = [], comercio: unknown[] = [], carreteras: unknown[] = []
  for (const e of datos.elements) {
    const t = e.tags ?? {}
    if (t.highway && e.geometry) {
      carreteras.push({
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: simplificar(e.geometry.map((g) => [r(g.lon), r(g.lat)])) },
        properties: { nombre: t.ref ? `${t.ref}${t.name ? ' · ' + t.name : ''}` : t.name ?? '' },
      })
    } else if (t.amenity === 'university' || t.amenity === 'college') {
      const f = punto(e, 'universidades'); if (f && t.name) universidades.push(f)
    } else {
      const f = punto(e, 'comercio'); if (f && t.name) comercio.push(f)
    }
  }
  const fc = (features: unknown[]) => ({ type: 'FeatureCollection', features })
  return NextResponse.json({
    fuente: 'OpenStreetMap (colaboradores de OSM, licencia ODbL)',
    fecha: new Date().toISOString().slice(0, 10),
    universidades: fc(universidades),
    comercio: fc(comercio),
    carreteras: fc(carreteras),
  })
}
