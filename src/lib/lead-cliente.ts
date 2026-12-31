// Envío de contactos desde el navegador. Lo usan todos los formularios de la web.

const PARAMETROS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid']
const CLAVE = 'mp_origen'

// Guarda de qué anuncio vino la persona apenas llega: así no se pierde al pasar de una página a otra
export function guardarOrigen() {
  const params = new URLSearchParams(window.location.search)
  const utm: Record<string, string> = {}
  for (const k of PARAMETROS) {
    const v = params.get(k)
    if (v) utm[k] = v
  }
  if (!Object.keys(utm).length) return
  try { sessionStorage.setItem(CLAVE, JSON.stringify(utm)) } catch { /* navegador sin almacenamiento */ }
}

function leerOrigen(): Record<string, string> {
  guardarOrigen()
  try { return JSON.parse(sessionStorage.getItem(CLAVE) ?? '{}') } catch { return {} }
}

export const FALLO_ENVIO = 'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.'

export interface Contacto {
  nombre: string
  telefono: string
  mensaje: string
  proyecto?: string
  extra?: Record<string, string>
  trampa: string
}

export function errorContacto({ nombre, telefono }: Pick<Contacto, 'nombre' | 'telefono'>): string | null {
  if (nombre.trim().length < 2) return 'Escribe tu nombre'
  if (!/^(51)?9\d{8}$/.test(telefono.replace(/\D/g, ''))) return 'Escribe tu celular de 9 dígitos'
  return null
}

// Devuelve null si se envió, o el mensaje de error para la persona
export async function enviarContacto(c: Contacto): Promise<string | null> {
  try {
    const r = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...c, pagina: window.location.href, utm: leerOrigen() }),
    })
    if (r.ok) return null
    const data = await r.json().catch(() => ({}))
    return data.error || FALLO_ENVIO
  } catch {
    return FALLO_ENVIO
  }
}
