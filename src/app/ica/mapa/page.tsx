import type { Metadata } from 'next'
import { listActiveProperties, SITE_URL } from '@/lib/properties-server'
import { CENTRO_DISTRITO } from '@/lib/ica-geo'
import { leerFiltros } from '@/lib/filtros'
import { TIPOS_ZONA, resumenM2 } from '@/lib/zonas'
import { obrasVisibles } from '@/content/obras-ica'
import { SiteHeader } from '@/components/site/site-header'
import { MapaIca, type PrecioZona, type PuntoPropiedad } from './mapa-ica'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Mapa de Ica: centros comerciales, salud, universidades, carreteras y propiedades | MiPropiedad.pe',
  description: 'Mira en un mapa de Ica dónde están los centros comerciales, la salud, las universidades, el turismo y las carreteras, y a qué distancia queda cada propiedad.',
  alternates: { canonical: `${SITE_URL}/ica/mapa` },
}

export default async function MapaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [lista, params] = await Promise.all([listActiveProperties(), searchParams])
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
      price: p.price,
      district: p.district,
      propertyType: p.propertyType,
      operationType: p.operationType || 'venta',
      statusLegal: p.statusLegal,
      areaTotal: p.areaTotal,
      foto: p.imageUrl ?? '',
      estado: p.estado ?? 'disponible',
      aproximada: !exacta,
      coord,
      // Desde aquí se miden las distancias
      referencia: exacta || !base ? coord : base,
    }]
  })
  // Precio por m² de cada distrito y tipo. El mapa solo pinta los que llegan al mínimo de publicaciones
  const precios: PrecioZona[] = TIPOS_ZONA.flatMap((t) =>
    Object.entries(CENTRO_DISTRITO).flatMap(([distrito, coord]) => {
      const r = resumenM2(lista.filter((p) => p.district === distrito && p.propertyType === t.v))
      return r ? [{ tipo: t.v, distrito, coord, n: r.n, prom: r.prom }] : []
    }))
  const filtros = leerFiltros({ get: (k) => { const v = params[k]; return (Array.isArray(v) ? v[0] : v) ?? null } })
  return (
    <div className="h-dvh flex flex-col">
      <SiteHeader />
      <h1 className="sr-only">Mapa de Ica</h1>
      <MapaIca propiedades={puntos} obras={obrasVisibles()} precios={precios} filtrosIniciales={{ ...filtros, q: '', distrito: 'all' }} />
    </div>
  )
}
