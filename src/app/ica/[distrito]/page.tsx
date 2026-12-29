import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PaginaZona } from '@/components/zona/pagina-zona'
import { datosZona, metaZona } from './datos'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ distrito: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const d = await datosZona((await params).distrito, null)
  return d ? metaZona(d) : { title: 'Zona no encontrada | MiPropiedad.pe', robots: { index: false } }
}

export default async function ZonaPage({ params }: Params) {
  const d = await datosZona((await params).distrito, null)
  if (!d) notFound()
  return <PaginaZona {...d} />
}
