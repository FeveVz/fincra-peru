// Saca latitud y longitud de un link de Google Maps (largo) o de texto «-14.06, -75.73»
export type Coords = { lat: number; lng: number }

const NUM = '(-?\\d{1,3}\\.\\d+)'
const PATRONES = [
  new RegExp(`!3d${NUM}!4d${NUM}`), // punto exacto del lugar
  new RegExp(`[?&](?:q|query|ll|destination|center)=(?:loc:)?${NUM}(?:,|%2C)\\s*\\+?${NUM}`, 'i'),
  new RegExp(`/search/${NUM},\\+?${NUM}`),
  new RegExp(`/place/${NUM},\\+?${NUM}`),
  new RegExp(`@${NUM},${NUM}`), // centro del mapa (último recurso)
  new RegExp(`^\\s*${NUM}\\s*,\\s*${NUM}\\s*$`), // coordenadas pegadas tal cual
]

export function coordsDeTexto(texto: string): Coords | null {
  let t = texto.trim()
  try { t = decodeURIComponent(t) } catch {}
  for (const re of PATRONES) {
    const m = t.match(re)
    if (m) {
      const lat = parseFloat(m[1]), lng = parseFloat(m[2])
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng }
    }
  }
  return null
}

// Perú, con margen
export function enPeru({ lat, lng }: Coords) {
  return lat > -18.6 && lat < 0.1 && lng > -81.5 && lng < -68.5
}

// Hosts de Google Maps que se aceptan (también los links cortos que se comparten desde el celular)
export function esLinkDeMaps(url: URL) {
  const h = url.hostname.toLowerCase()
  return (
    h === 'maps.app.goo.gl' ||
    (h === 'goo.gl' && url.pathname.startsWith('/maps')) ||
    h === 'maps.google.com' || /^maps\.google\.[a-z.]+$/.test(h) ||
    ((h === 'google.com' || h === 'www.google.com' || /^(www\.)?google\.com?\.[a-z]+$/.test(h)) && url.pathname.startsWith('/maps')) ||
    h === 'consent.google.com'
  )
}
