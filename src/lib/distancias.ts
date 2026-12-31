// Distancias en línea recta. Puntos como [longitud, latitud]
export type Punto = [number, number]

export function km(a: Punto, b: Punto) {
  const R = 6371, rad = Math.PI / 180
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// Punto de una línea (carretera) más cercano a p
export function masCercanoEnLinea(p: Punto, linea: Punto[]): Punto {
  // A esta escala basta tratar el terreno como plano, corrigiendo el ancho de los grados de longitud
  const f = Math.cos((p[1] * Math.PI) / 180)
  let mejor = linea[0], min = Infinity
  for (let i = 0; i < linea.length; i++) {
    const a = linea[i], b = linea[i + 1] ?? a
    const dx = (b[0] - a[0]) * f, dy = b[1] - a[1]
    const largo = dx * dx + dy * dy
    const t = largo ? Math.max(0, Math.min(1, ((p[0] - a[0]) * f * dx + (p[1] - a[1]) * dy) / largo)) : 0
    const q: Punto = [a[0] + (b[0] - a[0]) * t, a[1] + dy * t]
    const d = ((p[0] - q[0]) * f) ** 2 + (p[1] - q[1]) ** 2
    if (d < min) { min = d; mejor = q }
  }
  return mejor
}

export const textoKm = (d: number) => (d < 1 ? `${Math.max(50, Math.round((d * 1000) / 50) * 50)} m` : `${d.toLocaleString('es-PE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`)
