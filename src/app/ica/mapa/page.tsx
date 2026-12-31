import type { Metadata } from 'next'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { CENTRO_DISTRITO } from '@/lib/ica-geo'
import { SiteHeader } from '@/components/site/site-header'
import { MapaIca, type PuntoPropiedad } from './mapa-ica'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Mapa de Ica: universidades, comercio, carreteras y propiedades | MiPropiedad.pe',
  description: 'Mira en un mapa de Ica dónde están las universidades, el comercio y las carreteras principales, con las propiedades en venta encima.',
  alternates: { canonical: `${SITE_URL}/ica/mapa` },
}

export default async function MapaPage() {
  const lista = await listActiveProperties()
  const puntos: PuntoPropiedad[] = lista.flatMap((p, i) => {
    const exacta = p.latitude != null && p.longitude != null
    // Sin coordenadas ni centro conocido no se dibuja: mejor que ponerla en un lugar equivocado
    const base = CENTRO_DISTRITO[p.district] ?? null
    if (!exacta && !base) return []
    // Sin coordenadas: centro del distrito con un pequeño desfase para que no se encimen
    const ang = (i * 137.5 * Math.PI) / 180
    const coord: [number, number] = exacta || !base
      ? [Number(p.longitude), Number(p.latitude)]
      : [base[0] + Math.cos(ang) * 0.004, base[1] + Math.sin(ang) * 0.004]
    return [{
      slug: p.slug,
      titulo: p.title,
      precio: p.price,
      distrito: p.district,
      foto: p.imageUrl ?? '',
      estado: p.estado ?? 'disponible',
      aproximada: !exacta,
      coord,
    }]
  })
  return (
    <div className="h-dvh flex flex-col">
      <SiteHeader />
      <h1 className="sr-only">Mapa de Ica</h1>
      <MapaIca propiedades={puntos} />
    </div>
  )
}
