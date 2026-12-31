import { NextResponse } from 'next/server'
import { carreterasIca, lugaresIca, type Lugar } from '@/lib/capas-osm'

// Capas del mapa de Ica (GeoJSON) desde OpenStreetMap
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const coleccion = (features: unknown[]) => ({ type: 'FeatureCollection', features })
const puntos = (lugares: Lugar[], tipo: Lugar['tipo']) =>
  coleccion(lugares.filter((l) => l.tipo === tipo).map((l) => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: [l.lon, l.lat] }, properties: { nombre: l.nombre },
  })))

export async function GET() {
  try {
    const [{ fecha, lugares }, vias] = await Promise.all([lugaresIca(), carreterasIca()])
    return NextResponse.json(
      {
        fuente: 'OpenStreetMap (colaboradores de OSM, licencia ODbL)',
        fecha,
        universidades: puntos(lugares, 'universidad'),
        comercio: puntos(lugares, 'comercio'),
        carreteras: coleccion(vias.map((v) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: v.puntos }, properties: { nombre: v.nombre } }))),
      },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
    )
  } catch (error) {
    console.error('[mapa]', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'No se pudo leer OpenStreetMap' }, { status: 502, headers: { 'Cache-Control': 'no-store' } })
  }
}
