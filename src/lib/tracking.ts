'use client'

// UTM y Meta Pixel. Las UTM de la primera visita se guardan en la sesión para mandarlas con el lead.
const CLAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid']
const LLAVE = 'mp_utm'

export function guardarUtm() {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  const nuevas: Record<string, string> = {}
  for (const k of CLAVES) {
    const v = params.get(k)
    if (v) nuevas[k] = v.slice(0, 200)
  }
  if (Object.keys(nuevas).length) sessionStorage.setItem(LLAVE, JSON.stringify(nuevas))
}

export function leerUtm(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(sessionStorage.getItem(LLAVE) ?? '{}')
  } catch {
    return {}
  }
}

type Fbq = (accion: string, evento: string, datos?: Record<string, unknown>, opciones?: Record<string, unknown>) => void

export function evento(nombre: 'Lead' | 'Contact' | 'ViewContent' | 'InitiateCheckout', datos?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  const fbq = (window as unknown as { fbq?: Fbq }).fbq
  if (fbq) fbq('track', nombre, datos)
}
