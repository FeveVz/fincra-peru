import Link from 'next/link'
import { GraduationCap, ShoppingBag, MapPin } from 'lucide-react'
import type { Property } from '@/stores/property-store'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { CompareBar } from '@/components/site/compare-bar'
import { BotonAlerta } from '@/components/site/boton-alerta'
import { Destacadas } from '@/components/home/destacadas'
import { CENTRO_DISTRITO } from '@/lib/ica-geo'
import { km, type Lugar } from '@/lib/capas-osm'
import { SITE_URL } from '@/lib/properties-server'
import { DISTRITOS_ICA, TIPOS_ZONA, esOperacion, resumenAlquiler, resumenM2, slugTipo, slugZona, type Operacion, type TipoZona } from '@/lib/zonas'

const RADIO_KM = 3
const soles = (n: number) => `S/ ${n.toLocaleString('es-PE')}`

type Cerca = { fecha: string; uni: (Lugar & { d: number })[]; com: (Lugar & { d: number })[] } | null

export function cercaDe(distrito: string, osm: { fecha: string; lugares: Lugar[] } | null): Cerca {
  const centro = CENTRO_DISTRITO[distrito]
  if (!osm || !centro) return null
  const con = osm.lugares
    .map((l) => ({ ...l, d: km(centro, [l.lon, l.lat]) }))
    .filter((l) => l.d <= RADIO_KM)
    .sort((a, b) => a.d - b.d)
  return { fecha: osm.fecha, uni: con.filter((l) => l.tipo === 'universidad'), com: con.filter((l) => l.tipo === 'comercio') }
}

// Preguntas que se responden SOLO con datos que tenemos (publicaciones y OpenStreetMap)
export function preguntasZona(distrito: string, tipo: TipoZona | null, operacion: Operacion | null, lista: Property[], cerca: Cerca, hoy: string) {
  const qs: { q: string; a: string }[] = []
  if (tipo && operacion === 'alquiler') {
    const r = resumenAlquiler(lista)
    if (r) qs.push({
      q: `¿Cuánto cuesta alquilar ${tipo.f ? 'una' : 'un'} ${tipo.uno} en ${distrito}, Ica?`,
      a: `En ${r.n === 1 ? `${tipo.f ? 'la' : 'el'} ${tipo.uno} ${tipo.f ? 'publicada' : 'publicado'}` : `${tipo.f ? 'las' : 'los'} ${r.n} ${tipo.varios} ${tipo.f ? 'publicadas' : 'publicados'}`} en alquiler en MiPropiedad.pe, el alquiler ${r.n === 1 ? 'es' : 'promedio es'} ${soles(r.prom)} al mes${r.n > 1 ? ` (entre ${soles(r.min)} y ${soles(r.max)})` : ''}, al ${hoy}. Es lo que pide el dueño.`,
    })
  } else if (tipo) {
    const r = resumenM2(lista)
    if (r) qs.push({
      q: `¿Cuánto cuesta el m² de ${tipo.varios} en venta en ${distrito}, Ica?`,
      a: `En ${r.n === 1 ? `${tipo.f ? 'la' : 'el'} ${tipo.uno} ${tipo.f ? 'publicada' : 'publicado'}` : `${tipo.f ? 'las' : 'los'} ${r.n} ${tipo.varios} ${tipo.f ? 'publicadas' : 'publicados'}`} en MiPropiedad.pe, el precio ${r.n === 1 ? 'es' : 'promedio es'} ${soles(r.prom)} por m²${r.n > 1 ? ` (entre ${soles(r.min)} y ${soles(r.max)})` : ''}, al ${hoy}. Es el precio que pide el vendedor, no el precio final de venta.`,
    })
  } else {
    // Sin mezclar tipos: un terreno y un departamento no se comparan por m²
    const partes = TIPOS_ZONA.map((t) => ({ t, r: resumenM2(lista.filter((p) => p.propertyType === t.v)) })).filter((x) => x.r)
    if (partes.length) qs.push({
      q: `¿Cuánto cuesta el m² para comprar en ${distrito}, Ica?`,
      a: `Depende del tipo. Promedio pedido en lo publicado en venta en MiPropiedad.pe al ${hoy}: ${partes.map(({ t, r }) => `${t.varios}, ${soles(r!.prom)} por m² (${r!.n} ${r!.n === 1 ? 'publicación' : 'publicaciones'})`).join('; ')}. Es el precio que pide el vendedor, no el precio final de venta.`,
    })
  }
  if (cerca) {
    const u = cerca.uni.length
    qs.push({
      q: `¿Hay universidades o institutos cerca de ${distrito}?`,
      a: u
        ? `Sí. A menos de ${RADIO_KM} km del centro de ${distrito} hay ${u} ${u === 1 ? 'universidad o instituto registrado' : 'universidades o institutos registrados'} en OpenStreetMap, como ${cerca.uni.slice(0, 3).map((l) => l.nombre).join(', ')}. Datos consultados el ${cerca.fecha}.`
        : `En OpenStreetMap no aparecen universidades ni institutos a menos de ${RADIO_KM} km del centro de ${distrito} (consulta del ${cerca.fecha}).`,
    })
    const c = cerca.com.length
    qs.push({
      q: `¿Qué comercio hay cerca de ${distrito}?`,
      a: c
        ? `A menos de ${RADIO_KM} km del centro de ${distrito} hay ${c} ${c === 1 ? 'punto de comercio' : 'puntos de comercio'} (centros comerciales, supermercados y mercados) ${c === 1 ? 'registrado' : 'registrados'} en OpenStreetMap, como ${cerca.com.slice(0, 3).map((l) => l.nombre).join(', ')}. Datos consultados el ${cerca.fecha}.`
        : `En OpenStreetMap no aparecen centros comerciales, supermercados ni mercados a menos de ${RADIO_KM} km del centro de ${distrito} (consulta del ${cerca.fecha}).`,
    })
  }
  return qs
}

export function PaginaZona({
  distrito, tipo, operacion, lista, todas, cerca, preguntas,
}: {
  distrito: string
  tipo: TipoZona | null
  operacion: Operacion | null
  lista: Property[]
  todas: Property[]
  cerca: Cerca
  preguntas: { q: string; a: string }[]
}) {
  const base = `/ica/${slugZona(distrito)}`
  // Precio por m² sin mezclar tipos: el tipo de la página o el más publicado en venta del distrito
  const enVenta = lista.filter((p) => esOperacion(p, 'venta'))
  const tipoM2 = tipo ?? [...TIPOS_ZONA].sort((a, b) => enVenta.filter((p) => p.propertyType === b.v).length - enVenta.filter((p) => p.propertyType === a.v).length)[0]
  const r = enVenta.length ? resumenM2(enVenta.filter((p) => p.propertyType === tipoM2.v)) : null
  const ra = operacion === 'alquiler' ? resumenAlquiler(lista) : null
  const delDistrito = todas.filter((p) => p.district === distrito)
  const opTxt = operacion === 'alquiler' ? 'en alquiler' : 'en venta'
  const titulo = tipo ? `${tipo.plural} ${opTxt} en ${distrito}, Ica` : `Propiedades en venta y alquiler en ${distrito}, Ica`
  const visibles = lista.filter((p) => p.estado !== 'vendida').concat(lista.filter((p) => p.estado === 'vendida'))
  const otrasZonas = [...new Set([...DISTRITOS_ICA, ...todas.map((p) => p.district)])].filter((d) => d && d !== distrito).sort((a, b) => a.localeCompare(b, 'es'))

  const migas = [
    { nombre: 'Inicio', url: '/' },
    { nombre: 'Ica', url: '/ica' },
    { nombre: distrito, url: base },
    ...(tipo && operacion ? [{ nombre: `${tipo.plural} ${opTxt}`, url: `${base}/${slugTipo(tipo, operacion)}` }] : []),
  ]
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: migas.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.nombre, item: `${SITE_URL}${m.url === '/' ? '' : m.url}` })),
    },
    ...(lista.length
      ? [{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: titulo,
          numberOfItems: lista.length,
          itemListElement: lista.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/propiedades/${p.slug}`, name: p.title })),
        }]
      : []),
    ...(preguntas.length
      ? [{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: preguntas.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
        }]
      : []),
  ]

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main className="flex-1">
        {/* Cabecera */}
        <section className="bg-niebla border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 md:py-12">
            <nav aria-label="Ruta" className="text-[13px] text-gray-500 flex flex-wrap gap-1.5">
              {migas.map((m, i) => (
                <span key={m.url} className="flex gap-1.5">
                  {i > 0 && <span aria-hidden>›</span>}
                  {i < migas.length - 1 ? <Link href={m.url} className="hover:text-marca">{m.nombre}</Link> : <span className="text-noche font-bold">{m.nombre}</span>}
                </span>
              ))}
            </nav>
            <h1 className="mt-3 text-[30px] md:text-[42px] leading-tight font-bold tracking-tight text-noche">{titulo}</h1>
            <p className="mt-2 text-base md:text-[17px] text-gray-600">
              {lista.length
                ? `${lista.length} ${lista.length === 1 ? 'publicación' : 'publicaciones'} con ficha técnica${operacion === 'alquiler' ? ', fotos y alquiler al mes.' : ', estado legal y precio por m².'}`
                : `Todavía no hay ${tipo ? `${tipo.varios} ${opTxt}` : 'propiedades'} ${tipo && !tipo.f ? 'publicados' : 'publicadas'} en ${distrito}.`}
            </p>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl">
              <Dato valor={String(lista.length)} texto={lista.length === 1 ? 'publicada' : 'publicadas'} />
              {operacion === 'alquiler'
                ? <Dato valor={ra ? soles(ra.prom) : '—'} texto="al mes, alquiler promedio pedido" />
                : <Dato valor={r ? soles(r.prom) : '—'} texto={tipo ? 'por m², promedio pedido' : `por m² en ${tipoM2.varios} en venta`} />}
              <Dato valor={cerca ? String(cerca.uni.length) : '—'} texto={`universidades e institutos a ${RADIO_KM} km`} />
              <Dato valor={cerca ? String(cerca.com.length) : '—'} texto={`puntos de comercio a ${RADIO_KM} km`} />
            </div>
            {/* Tipos dentro del distrito, en venta y en alquiler */}
            <div className="mt-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Chip href={base} activo={!tipo} texto={`Todo (${delDistrito.length})`} />
              </div>
              {(['venta', 'alquiler'] as const).map((o) => (
                <div key={o} className="flex flex-wrap items-center gap-2">
                  <span className="w-[88px] text-xs font-bold uppercase tracking-wider text-gray-500">{o === 'venta' ? 'En venta' : 'En alquiler'}</span>
                  {TIPOS_ZONA.map((t) => (
                    <Chip key={t.v} href={`${base}/${slugTipo(t, o)}`} activo={tipo?.v === t.v && operacion === o}
                      texto={`${t.plural} (${delDistrito.filter((p) => p.propertyType === t.v && esOperacion(p, o)).length})`} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Publicaciones */}
        <section className="py-10 md:py-14">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <h2 className="text-[24px] md:text-[30px] font-bold tracking-tight text-noche">
              {tipo ? `${tipo.plural} ${opTxt} ${tipo.f ? 'publicadas' : 'publicados'} en ${distrito}` : `Publicadas en ${distrito}`}
            </h2>
            {visibles.length > 0 && <Destacadas lista={visibles} />}
            <div className={`${visibles.length ? 'mt-8' : 'mt-6'} rounded-2xl border-[1.5px] border-dashed border-gray-300 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-4 md:gap-8`}>
              <div className="flex-1">
                <p className="text-noche font-bold text-lg">
                  {visibles.length ? '¿No es lo que buscas?' : `Aún no hay ${tipo ? `${tipo.varios} ${opTxt}` : 'propiedades'} aquí.`}
                </p>
                <p className="text-gray-600 mt-1">Crea una alerta y te escribimos cuando se publique algo así en {distrito}. Sin cuenta.</p>
              </div>
              <BotonAlerta criterios={{ operacion: operacion ?? undefined, tipo: tipo?.v, distrito }} />
            </div>
          </div>
        </section>

        {/* Qué hay cerca */}
        {cerca && (
          <section className="py-10 md:py-14 bg-niebla">
            <div className="max-w-7xl mx-auto px-5 md:px-8">
              <h2 className="text-[24px] md:text-[30px] font-bold tracking-tight text-noche">Qué hay cerca de {distrito}</h2>
              <p className="mt-1 text-gray-600">A menos de {RADIO_KM} km en línea recta del centro del distrito.</p>
              <div className="mt-6 grid md:grid-cols-2 gap-5">
                <ListaCerca icono={<GraduationCap className="w-5 h-5" />} titulo="Universidades e institutos" items={cerca.uni} />
                <ListaCerca icono={<ShoppingBag className="w-5 h-5" />} titulo="Centros comerciales, supermercados y mercados" items={cerca.com} />
              </div>
              <p className="mt-4 text-xs text-gray-500">
                Fuente: OpenStreetMap (colaboradores de OSM, licencia ODbL), consultado el {cerca.fecha}. Puede faltar algún lugar.{' '}
                <Link href="/ica/mapa" className="text-marca font-bold">Verlo en el mapa de Ica →</Link>
              </p>
            </div>
          </section>
        )}

        {/* Preguntas frecuentes */}
        {preguntas.length > 0 && (
          <section className="py-10 md:py-14">
            <div className="max-w-3xl mx-auto px-5 md:px-8">
              <h2 className="text-[24px] md:text-[30px] font-bold tracking-tight text-noche">Preguntas frecuentes sobre {distrito}</h2>
              <div className="mt-5 divide-y divide-gray-200 border-y border-gray-200">
                {preguntas.map((x) => (
                  <div key={x.q} className="py-5">
                    <h3 className="font-bold text-noche text-[17px]">{x.q}</h3>
                    <p className="mt-1.5 text-gray-700 leading-relaxed">{x.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Otras zonas */}
        <section className="py-10 md:py-14 border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <h2 className="text-[20px] md:text-[24px] font-bold tracking-tight text-noche">
              {tipo ? `${tipo.plural} ${opTxt} en otras zonas de Ica` : 'Otras zonas de Ica'}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {otrasZonas.map((d) => (
                <Link key={d} href={`/ica/${slugZona(d)}${tipo && operacion ? `/${slugTipo(tipo, operacion)}` : ''}`} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-gray-200 px-3.5 h-9 text-sm font-bold text-noche hover:border-marca hover:text-marca">
                  <MapPin className="w-3.5 h-3.5" />{d}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <FloatingContact mensaje={`Consulta desde ${titulo}`} />
      <CompareBar />
    </div>
  )
}

function Dato({ valor, texto }: { valor: string; texto: string }) {
  return (
    <div className="rounded-xl bg-white border-[1.5px] border-gray-200 px-4 py-3">
      <p className="text-[22px] font-bold text-noche leading-tight">{valor}</p>
      <p className="text-xs text-gray-500 mt-0.5 leading-snug">{texto}</p>
    </div>
  )
}

function Chip({ href, activo, texto }: { href: string; activo: boolean; texto: string }) {
  return (
    <Link href={href} aria-current={activo ? 'page' : undefined}
      className={`inline-flex items-center h-9 px-3.5 rounded-full text-sm font-bold border-[1.5px] ${activo ? 'bg-marca border-marca text-white' : 'bg-white border-gray-200 text-noche hover:border-marca'}`}>
      {texto}
    </Link>
  )
}

function ListaCerca({ icono, titulo, items }: { icono: React.ReactNode; titulo: string; items: { nombre: string; d: number }[] }) {
  return (
    <div className="rounded-2xl bg-white border-[1.5px] border-gray-200 p-5">
      <div className="flex items-center gap-2 text-marca">{icono}<h3 className="font-bold text-noche">{titulo}</h3><span className="ml-auto text-sm font-bold text-gray-500">{items.length}</span></div>
      {items.length ? (
        <ul className="mt-3 divide-y divide-gray-100">
          {items.slice(0, 6).map((l) => (
            <li key={l.nombre + l.d} className="flex justify-between gap-4 py-2 text-[15px]">
              <span className="text-noche">{l.nombre}</span>
              <span className="text-gray-500 whitespace-nowrap">{l.d.toFixed(1).replace('.', ',')} km</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[15px] text-gray-500">No hay registros en este radio.</p>
      )}
    </div>
  )
}
