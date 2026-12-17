import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { isAdmin, unauthorized } from '@/lib/admin-session'
import { supabase } from '@/lib/supabase'

const BUCKET = 'fotos'
const MAX_BYTES = 4 * 1024 * 1024 // el panel comprime antes de subir
const TIPOS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

let bucketListo = false

// Crea el bucket público «fotos» la primera vez (con la clave del servidor)
async function asegurarBucket() {
  if (bucketListo) return
  const { data } = await supabase.storage.getBucket(BUCKET)
  if (!data) {
    const { error } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: Object.keys(TIPOS),
    })
    if (error && !/already exists/i.test(error.message)) throw error
  }
  bucketListo = true
}

// POST - sube una foto y devuelve su URL pública (solo admin)
export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized()
  try {
    const form = await request.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'Falta la foto' }, { status: 400 })
    const ext = TIPOS[file.type]
    if (!ext) return NextResponse.json({ error: 'Formato no admitido (JPG, PNG o WEBP)' }, { status: 400 })
    if (file.size > MAX_BYTES) return NextResponse.json({ error: 'La foto pesa más de 4 MB' }, { status: 400 })

    await asegurarBucket()
    const ruta = `propiedades/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext}`
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(ruta, Buffer.from(await file.arrayBuffer()), { contentType: file.type, cacheControl: '31536000' })
    if (error) {
      console.error('[fotos] error al subir:', error.message)
      return NextResponse.json({ error: 'No se pudo subir la foto' }, { status: 500 })
    }
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(ruta)
    return NextResponse.json({ url: data.publicUrl })
  } catch (error) {
    console.error('[fotos] error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'No se pudo subir la foto' }, { status: 500 })
  }
}
