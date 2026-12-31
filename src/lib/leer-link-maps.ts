import { coordsDeTexto, enPeru, type Coords } from '@/lib/coords-mapa'

// Saca el punto de un link de Google Maps. Los links cortos (los que se comparten
// desde el celular) los abre el servidor. Lanza un error con el motivo en simple.
export async function leerLinkMaps(link: string): Promise<Coords> {
  const directo = coordsDeTexto(link)
  if (directo) {
    if (!enPeru(directo)) throw new Error('Ese punto no está en Perú. Revisa el link.')
    return directo
  }
  const res = await fetch('/api/admin/ubicacion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ link }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'No se pudo leer el link')
  return data as Coords
}
