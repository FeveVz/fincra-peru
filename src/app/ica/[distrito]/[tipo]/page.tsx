import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PaginaZona } from '@/components/zona/pagina-zona'
import { tipoDeSlug } from '@/lib/zonas'
import { datosZona, metaZona } from '../datos'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ distrito: string; tipo: string }> }

async function cargar(params: Params['params']) {
  const { distrito, tipo } = await params
  const t = tipoDeSlug(tipo)
  return t ? datosZona(distrito, t.tipo, t.operacion) : null
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const d = await cargar(params)
  return d ? metaZona(d) : { title: 'Página no encontrada | MiPropiedad.pe', robots: { index: false } }
}

export default async function ZonaTipoPage({ params }: Params) {
  const d = await cargar(params)
  if (!d) notFound()
  return <PaginaZona {...d} />
}
