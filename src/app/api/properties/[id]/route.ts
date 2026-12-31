import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { isAdmin, unauthorized } from '@/lib/admin-session'
import { supabase } from '@/lib/supabase'
import { TAG_PROPIEDADES, toCamel } from '@/lib/properties-server'
import { aFila, errorEnFila } from '@/lib/property-row'

type Contexto = { params: Promise<{ id: string }> }

// PUT - editar (todo o solo algunos campos)
export async function PUT(request: NextRequest, { params }: Contexto) {
  if (!isAdmin(request)) return unauthorized()
  try {
    const { id } = await params
    const fila = aFila(await request.json())
    const falta = errorEnFila(fila, false)
    if (falta) return NextResponse.json({ error: falta }, { status: 400 })

    if ('price' in fila || 'area_total' in fila || 'estado' in fila) {
      const { data: antes, error } = await supabase
        .from('properties').select('price, area_total, estado, vendida_en').eq('id', id).maybeSingle()
      if (error) throw new Error(error.message)
      if (!antes) return NextResponse.json({ error: 'Esa propiedad ya no existe' }, { status: 404 })
      fila.precio_m2 = Number(fila.price ?? antes.price) / Number(fila.area_total ?? antes.area_total)
      // Fecha de venta: arranca los 90 días con el sello «Vendida»
      if (fila.estado === 'vendida') fila.vendida_en = (antes.estado === 'vendida' && antes.vendida_en) || new Date().toISOString()
      else if ('estado' in fila) fila.vendida_en = null
    }

    const { data, error } = await supabase.from('properties').update(fila).eq('id', id).select().maybeSingle()
    if (error) {
      console.error('[propiedades] error al editar:', error.message)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    if (!data) return NextResponse.json({ error: 'Esa propiedad ya no existe' }, { status: 404 })
    revalidateTag(TAG_PROPIEDADES, { expire: 0 })
    return NextResponse.json({ property: toCamel(data as Record<string, unknown>) })
  } catch (error) {
    console.error('[propiedades] error al editar:', error)
    return NextResponse.json({ error: 'No se pudo guardar la propiedad' }, { status: 500 })
  }
}

// DELETE - eliminar
export async function DELETE(request: NextRequest, { params }: Contexto) {
  if (!isAdmin(request)) return unauthorized()
  try {
    const { id } = await params
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) {
      console.error('[propiedades] error al eliminar:', error.message)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    revalidateTag(TAG_PROPIEDADES, { expire: 0 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[propiedades] error al eliminar:', error)
    return NextResponse.json({ error: 'No se pudo eliminar la propiedad' }, { status: 500 })
  }
}
