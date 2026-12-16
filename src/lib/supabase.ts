import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

// Clave del servidor (SUPABASE_SECRET_KEY) si existe: con RLS activo, la clave
// pública solo puede leer propiedades activas y la escritura va por la API
// protegida. Se crea al primer uso para que el build no dependa de las variables.
function getClient(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) throw new Error('Faltan las variables de Supabase')
    client = createClient(url, key, { auth: { persistSession: false } })
  }
  return client
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const c = getClient()
    const value = Reflect.get(c, prop, c)
    return typeof value === 'function' ? value.bind(c) : value
  },
})
