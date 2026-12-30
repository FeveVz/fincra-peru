import { NextRequest, NextResponse } from 'next/server'
import { isAdmin, unauthorized } from '@/lib/admin-session'
import { coordsDeTexto, enPeru, esLinkDeMaps } from '@/lib/coords-mapa'

// Abre un link corto de Google Maps (maps.app.goo.gl) y devuelve sus coordenadas.
// Solo sigue saltos dentro de Google Maps.
export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized()
  const { link } = await request.json().catch(() => ({ link: '' }))
  if (typeof link !== 'string' || !link.trim()) return NextResponse.json({ error: 'Pega el link' }, { status: 400 })

  const directo = coordsDeTexto(link)
  if (directo) return responder(directo)

  let url: URL
  try { url = new URL(link.trim()) } catch { return NextResponse.json({ error: 'Eso no es un link de Google Maps' }, { status: 400 }) }

  for (let salto = 0; salto < 6; salto++) {
    if (!esLinkDeMaps(url)) return NextResponse.json({ error: 'Eso no es un link de Google Maps' }, { status: 400 })
    // Página de consentimiento: el destino real va en «continue»
    const cont = url.hostname === 'consent.google.com' ? url.searchParams.get('continue') : null
    if (cont) { try { url = new URL(cont); continue } catch { break } }

    const c = coordsDeTexto(url.toString())
    if (c) return responder(c)

    const res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(8000) }).catch(() => null)
    if (!res) break
    const destino = res.headers.get('location')
    if (destino && res.status >= 300 && res.status < 400) {
      url = new URL(destino, url)
      continue
    }
    // Sin redirección: buscar el punto dentro de la página
    if (res.ok) {
      const html = (await res.text()).slice(0, 500_000)
      const c2 = coordsDeTexto(html.match(/https:\/\/www\.google\.[^"'\s]*\/maps\/[^"'\s]+/)?.[0] ?? '') ?? coordsDeTexto(html.match(/!3d-?\d+\.\d+!4d-?\d+\.\d+/)?.[0] ?? '')
      if (c2) return responder(c2)
    }
    break
  }
  return NextResponse.json({ error: 'No encontré el punto en ese link. En Google Maps toca la propiedad para que salga el pin rojo y vuelve a copiar el link.' }, { status: 422 })
}

function responder(c: { lat: number; lng: number }) {
  if (!enPeru(c)) return NextResponse.json({ error: 'Ese punto no está en Perú. Revisa el link.' }, { status: 422 })
  return NextResponse.json(c, { headers: { 'Cache-Control': 'no-store' } })
}
