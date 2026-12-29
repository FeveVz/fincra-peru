import { NextRequest, NextResponse } from 'next/server'

// Formulario de la web → CierraLead (empresa tupropiedad).
// La clave va solo en el servidor (CIERRALEAD_CLAVE); el navegador nunca la ve.

const MAX = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

// Freno simple por IP (por instancia): 5 envíos cada 10 minutos
const envios = new Map<string, number[]>()
function demasiados(ip: string): boolean {
  const ahora = Date.now()
  const lista = (envios.get(ip) ?? []).filter(t => ahora - t < 10 * 60 * 1000)
  lista.push(ahora)
  envios.set(ip, lista)
  if (envios.size > 5000) envios.clear()
  return lista.length > 5
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  }

  // Trampa para bots: campo oculto que una persona nunca llena
  if (MAX(body.empresa, 100)) return NextResponse.json({ ok: true })

  const nombre = MAX(body.nombre, 120)
  const telefono = MAX(body.telefono, 30)
  const digitos = telefono.replace(/\D/g, '')
  if (nombre.length < 2) return NextResponse.json({ error: 'Escribe tu nombre' }, { status: 422 })
  if (!/^(51)?9\d{8}$/.test(digitos)) return NextResponse.json({ error: 'Escribe un celular de 9 dígitos que empiece con 9' }, { status: 422 })

  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'sin-ip'
  if (demasiados(ip)) return NextResponse.json({ error: 'Ya recibimos tus datos. Te llamamos en breve.' }, { status: 429 })

  const url = process.env.CIERRALEAD_URL
  const clave = process.env.CIERRALEAD_CLAVE
  if (!url || !clave) {
    console.error('[leads] Falta CIERRALEAD_URL o CIERRALEAD_CLAVE')
    return NextResponse.json({ error: 'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.' }, { status: 503 })
  }

  const utm: Record<string, string> = {}
  const recibidas = (body.utm && typeof body.utm === 'object' ? body.utm : {}) as Record<string, unknown>
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid']) {
    const v = MAX(recibidas[k], 200)
    if (v) utm[k] = v
  }
  const extra: Record<string, string> = {}
  // Datos extra de la web (alerta de búsqueda, dueño que quiere publicar): máximo 12 campos de texto
  const extraRecibido = (body.extra && typeof body.extra === 'object' ? body.extra : {}) as Record<string, unknown>
  for (const [k, v] of Object.entries(extraRecibido).slice(0, 12)) {
    const clave = MAX(k, 40), valor = MAX(v, 200)
    if (clave && valor) extra[clave] = valor
  }
  const cuando = MAX(body.cuando, 60)
  if (cuando) extra['Cuándo piensa comprar'] = cuando

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clave}` },
      body: JSON.stringify({
        nombre,
        telefono: digitos.length === 9 ? `+51${digitos}` : `+${digitos}`,
        proyecto: MAX(body.proyecto, 120),
        mensaje: MAX(body.mensaje, 800),
        // Una sola campaña en CierraLead: ahí se define el asesor. La fuente (UTM) va aparte
        campana: 'WEB | MiPropiedad.pe',
        pagina: MAX(body.pagina, 300),
        utm,
        extra,
      }),
      signal: AbortSignal.timeout(15000),
    })
    if (!r.ok) {
      console.error('[leads] CierraLead respondió', r.status, (await r.text()).slice(0, 200))
      return NextResponse.json({ error: 'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.' }, { status: 502 })
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[leads] Error al enviar a CierraLead', error)
    return NextResponse.json({ error: 'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.' }, { status: 502 })
  }
}
