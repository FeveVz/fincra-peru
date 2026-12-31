import { NextRequest, NextResponse } from 'next/server'

// Formulario de la web → CierraLead (empresa tupropiedad).
// La clave va solo en el servidor (CIERRALEAD_CLAVE); el navegador nunca la ve.

const texto = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const objeto = (v: unknown) => (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
const FALLO = 'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.'

// Freno simple (por instancia del servidor), en ventanas de 10 minutos.
// En el celular muchas personas comparten la misma IP: por eso el tope por IP es alto
// y el que evita repetidos va por número de teléfono, contando solo lo que sí se envió.
const VENTANA = 10 * 60 * 1000
const MAX_POR_IP = 40
const MAX_POR_TELEFONO = 3
const registro = new Map<string, number[]>()
function recientes(clave: string): number[] {
  const lista = (registro.get(clave) ?? []).filter((t) => Date.now() - t < VENTANA)
  registro.set(clave, lista)
  return lista
}
function anotar(clave: string) {
  if (registro.size > 5000) registro.clear()
  registro.set(clave, [...recientes(clave), Date.now()])
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = objeto(await request.json())
  } catch {
    return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  }

  // Trampa para bots: campo oculto que una persona nunca llena
  if (texto(body.trampa, 100)) {
    console.warn('[leads] descartado por el campo trampa')
    return NextResponse.json({ ok: true })
  }

  const nombre = texto(body.nombre, 120)
  const digitos = texto(body.telefono, 30).replace(/\D/g, '')
  if (nombre.length < 2) return NextResponse.json({ error: 'Escribe tu nombre' }, { status: 422 })
  if (!/^(51)?9\d{8}$/.test(digitos)) return NextResponse.json({ error: 'Escribe un celular de 9 dígitos que empiece con 9' }, { status: 422 })
  const telefono = `+51${digitos.slice(-9)}`

  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'sin-ip'
  if (recientes(telefono).length >= MAX_POR_TELEFONO) return NextResponse.json({ error: 'Ya recibimos tus datos. Te llamamos en breve.' }, { status: 429 })
  if (recientes(`ip:${ip}`).length >= MAX_POR_IP) return NextResponse.json({ error: 'Hay demasiados envíos desde esta conexión. Espera unos minutos y vuelve a intentarlo.' }, { status: 429 })
  anotar(`ip:${ip}`)

  const url = process.env.CIERRALEAD_URL
  const clave = process.env.CIERRALEAD_CLAVE
  if (!url || !clave) {
    console.error('[leads] Falta CIERRALEAD_URL o CIERRALEAD_CLAVE')
    return NextResponse.json({ error: FALLO }, { status: 503 })
  }

  const utm: Record<string, string> = {}
  const recibidas = objeto(body.utm)
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid']) {
    const v = texto(recibidas[k], 200)
    if (v) utm[k] = v
  }
  // Datos extra de la web (alerta de búsqueda, dueño que quiere publicar): máximo 12 campos de texto
  const extra: Record<string, string> = {}
  for (const [k, v] of Object.entries(objeto(body.extra)).slice(0, 12)) {
    const nombreCampo = texto(k, 40), valor = texto(v, 200)
    if (nombreCampo && valor) extra[nombreCampo] = valor
  }

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clave}` },
      body: JSON.stringify({
        nombre,
        telefono,
        proyecto: texto(body.proyecto, 120),
        mensaje: texto(body.mensaje, 800),
        // Una sola campaña en CierraLead: ahí se define el asesor. La fuente (UTM) va aparte
        campana: 'WEB | MiPropiedad.pe',
        pagina: texto(body.pagina, 300),
        utm,
        extra,
      }),
      signal: AbortSignal.timeout(15000),
    })
    if (!r.ok) {
      console.error('[leads] CierraLead respondió', r.status, (await r.text()).slice(0, 200))
      return NextResponse.json({ error: FALLO }, { status: 502 })
    }
    anotar(telefono)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[leads] Error al enviar a CierraLead', error)
    return NextResponse.json({ error: FALLO }, { status: 502 })
  }
}
