import { NextResponse } from 'next/server'
import { carreterasIca, lugaresIca, type Lugar, type TipoLugar } from '@/lib/capas-osm'

// Capas del mapa de Ica (GeoJSON) desde OpenStreetMap
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const coleccion = (features: unknown[]) => ({ type: 'FeatureCollection', features })
const TIPOS: TipoLugar[] = ['universidad', 'centro_comercial', 'comercio', 'salud', 'colegio', 'turismo', 'plaza']
const puntos = (lugares: Lugar[], tipo: TipoLugar) =>
  coleccion(lugares.filter((l) => l.tipo === tipo).map((l) => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: [l.lon, l.lat] }, properties: { nombre: l.nombre },
  })))

export async function GET() {
  try {
    // Una detrás de otra: OpenStreetMap rechaza varias consultas a la vez desde la misma conexión
    const { fecha, lugares } = await lugaresIca()
    const vias = await carreterasIca()
    return NextResponse.json(
      {
        fuente: 'OpenStreetMap (colaboradores de OSM, licencia ODbL)',
        fecha,
        lugares: Object.fromEntries(TIPOS.map((t) => [t, puntos(lugares, t)])),
        carreteras: coleccion(vias.map((v) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: v.puntos }, properties: { nombre: v.nombre } }))),
      },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } },
    )
  } catch (error) {
    console.error('[mapa]', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'No se pudo leer OpenStreetMap', detalle: error instanceof Error ? error.message : '' }, { status: 502, headers: { 'Cache-Control': 'no-store' } })
  }
}
