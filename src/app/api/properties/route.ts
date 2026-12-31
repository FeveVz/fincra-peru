import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { isAdmin, unauthorized } from '@/lib/admin-session'
import { supabase } from '@/lib/supabase'
import { listActiveProperties, TAG_PROPIEDADES, toCamel } from '@/lib/properties-server'
import { aFila, errorEnFila } from '@/lib/property-row'
import { aSlug } from '@/lib/property-utils'

// GET - lista de propiedades. Con ?panel=1 incluye las ocultas y pide sesión del panel
// (si la sesión venció responde 401, en vez de devolver una lista incompleta).
export async function GET(request: NextRequest) {
  const panel = request.nextUrl.searchParams.get('panel') === '1'
  if (panel && !isAdmin(request)) return unauthorized()
  try {
    if (!panel) {
      const properties = await listActiveProperties()
      return NextResponse.json({ properties, total: properties.length })
    }
    const { data, error } = await supabase.from('properties').select('*').order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    const properties = (data as Record<string, unknown>[]).map(toCamel)
    return NextResponse.json({ properties, total: properties.length }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('[propiedades] error al listar:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'No se pudo leer la lista de propiedades' }, { status: 500 })
  }
}

// POST - crear
export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return unauthorized()
  try {
    const fila: Record<string, unknown> = {
      operation_type: 'venta',
      department: 'Ica',
      province: 'Ica',
      status_legal: 'En Trámite',
      estado: 'disponible',
      ...aFila(await request.json()),
    }
    const falta = errorEnFila(fila, true)
    if (falta) return NextResponse.json({ error: falta }, { status: 400 })
    fila.slug ??= aSlug(String(fila.title)) || Date.now().toString(36)
    fila.precio_m2 = Number(fila.price) / Number(fila.area_total)
    if (fila.estado === 'vendida') fila.vendida_en = new Date().toISOString()

    const { data, error } = await supabase.from('properties').insert(fila).select().single()
    if (error) {
      console.error('[propiedades] error al crear:', error.message)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    revalidateTag(TAG_PROPIEDADES, { expire: 0 })
    return NextResponse.json({ property: toCamel(data as Record<string, unknown>) }, { status: 201 })
  } catch (error) {
    console.error('[propiedades] error al crear:', error)
    return NextResponse.json({ error: 'No se pudo crear la propiedad' }, { status: 500 })
  }
}
