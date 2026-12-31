'use client'

import { useCallback, useState } from 'react'
import type { Property } from '@/stores/property-store'

// Explica en simple por qué no se pudo (lo que responde el servidor)
async function motivoError(res: Response): Promise<string> {
  if (res.status === 401) return 'Tu sesión venció. Escribe tu clave y vuelve a tocar el botón.'
  if (res.status === 429) return 'Demasiados intentos seguidos. Espera un minuto y vuelve a tocar el botón.'
  const data = await res.json().catch(() => null)
  const msg: string = typeof data?.error === 'string' ? data.error : ''
  if (/duplicate key|slug/i.test(msg)) return 'Ya existe una propiedad con esa dirección web. Cambia el título y vuelve a intentar.'
  if (/fetch failed|ECONN|timeout/i.test(msg)) return 'La base de datos no respondió. Espera un momento e inténtalo otra vez.'
  if (res.status >= 500 || !msg) return `El servidor no respondió (error ${res.status}). Espera un momento e inténtalo otra vez.`
  return msg
}

export function useAdminProperties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // useCallback: la función debe ser la misma en cada render; si cambia, el panel
  // vuelve a pedir la lista sin parar (bucle que disparaba el límite de 60/min)
  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/properties?panel=1')
      if (res.ok) {
        setProperties((await res.json()).properties)
        setError('')
      } else setError(await motivoError(res))
    } catch {
      setError('No hay conexión a internet. Revisa tu señal e inténtalo otra vez.')
    }
    setLoading(false)
  }, [])

  // Crea (sin id), edita o elimina. Devuelve true, o el motivo por el que no se pudo
  const guardar = useCallback(async (metodo: 'POST' | 'PUT' | 'DELETE', id: string | null, datos?: Record<string, unknown>): Promise<true | string> => {
    try {
      const res = await fetch(id ? `/api/properties/${id}` : '/api/properties', {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: datos && JSON.stringify(datos),
      })
      if (!res.ok) return motivoError(res)
      await cargar()
      return true
    } catch {
      return 'No hay conexión a internet. Revisa tu señal e inténtalo otra vez.'
    }
  }, [cargar])

  return { properties, loading, error, cargar, guardar }
}
