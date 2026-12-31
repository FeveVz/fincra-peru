import type { Capas } from './mapa-ica'
import { km, masCercanoEnLinea, type Punto } from '@/lib/distancias'

export type Cercano = { que: string; nombre: string; d: number; punto: Punto }

const TIPOS = [
  // Solo universidades: los institutos y centros técnicos están en la misma capa
  { que: 'Universidad', tipo: 'universidad', solo: /universi/i },
  { que: 'Centro comercial', tipo: 'centro_comercial' },
  { que: 'Centro de salud', tipo: 'salud' },
  { que: 'Colegio', tipo: 'colegio' },
  { que: 'Plaza', tipo: 'plaza' },
] as const

// Lo más cercano de cada cosa a un punto, en línea recta
export function loMasCercano(p: Punto, capas: Capas): Cercano[] {
  const lista: Cercano[] = []
  for (const t of TIPOS) {
    let mejor: Cercano | null = null
    for (const f of capas.lugares[t.tipo].features) {
      const nombre = String(f.properties?.nombre ?? '')
      if ('solo' in t && !t.solo.test(nombre)) continue
      const punto = (f.geometry as GeoJSON.Point).coordinates as Punto
      const d = km(p, punto)
      if (!mejor || d < mejor.d) mejor = { que: t.que, nombre, d, punto }
    }
    if (mejor) lista.push(mejor)
  }
  let via: Cercano | null = null
  for (const f of capas.carreteras.features) {
    const punto = masCercanoEnLinea(p, (f.geometry as GeoJSON.LineString).coordinates as Punto[])
    const d = km(p, punto)
    if (!via || d < via.d) via = { que: 'Carretera', nombre: String(f.properties?.nombre || 'Carretera principal'), d, punto }
  }
  if (via) lista.splice(2, 0, via)
  return lista
}
