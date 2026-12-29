import Link from 'next/link'
import Image from 'next/image'
import { Search, Landmark, GraduationCap, Route, ShoppingBag, Palmtree, TriangleAlert } from 'lucide-react'
import type { Property } from '@/stores/property-store'
import { VentanaPaso } from './ventana-paso'
import { slugZona } from '@/lib/zonas'
import { GUIAS } from '@/content/guias'
import { ICA_EN_DATOS } from '@/content/ica-en-datos'

const btn = 'inline-flex items-center justify-center h-11 px-5 rounded-xl font-bold text-sm transition-colors'
const btnAzul = `${btn} bg-marca text-white hover:bg-marca-hover`
const btnLinea = `${btn} border-[1.5px] border-marca text-marca bg-white hover:bg-marca hover:text-white`

function Cabeza({ kick, titulo, bajada, children, claro }: { kick: string; titulo: string; bajada?: string; children?: React.ReactNode; claro?: boolean }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
      <div>
        <p className={`text-xs font-bold tracking-[0.14em] uppercase mb-2 ${claro ? 'text-[#9DB0EA]' : 'text-marca'}`}>{kick}</p>
        <h2 className={`text-[27px] md:text-[34px] leading-tight font-bold tracking-tight ${claro ? 'text-white' : 'text-noche'}`}>{titulo}</h2>
        {bajada && <p className={`mt-2 max-w-2xl text-base md:text-[17px] leading-relaxed ${claro ? 'text-white/75' : 'text-gray-600'}`}>{bajada}</p>}
      </div>
      {children}
    </div>
  )
}

const TIPOS = [
  { v: 'terreno', t: 'Terrenos' },
  { v: 'casa', t: 'Casas' },
  { v: 'departamento', t: 'Departamentos' },
  { v: 'local_comercial', t: 'Locales' },
]
const PRECIOS = [80000, 150000, 250000, 400000]
const campo = 'w-full rounded-xl border-[1.5px] border-gray-200 bg-white px-3 pt-5 pb-2 text-[15px] font-bold text-noche appearance-none focus:border-marca outline-none'
const etiqueta = 'absolute left-3 top-2 text-[10.5px] font-bold uppercase tracking-wider text-gray-500 pointer-events-none'

// Portada: frase de marca + buscador que lleva a /propiedades con los filtros puestos
export function HeroBuscador({ distritos }: { distritos: string[] }) {
  return (
    <section className="relative bg-noche text-white overflow-hidden">
      <div className="relative h-56 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[48%]">
        <Image src="/demo/familia-parque.jpg" alt="Familia en el parque de un condominio" fill priority sizes="(min-width: 768px) 48vw, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-noche via-noche/20 to-transparent md:via-transparent" />
        <span className="absolute right-2.5 bottom-2.5 text-[11px] bg-noche/75 text-white px-2 py-0.5 rounded">Foto referencial · IA</span>
      </div>
      <div className="relative max-w-7xl mx-auto px-5 md:px-8 pt-6 pb-10 md:py-20">
        <h1 className="text-[36px] md:text-[54px] leading-[1.05] font-bold tracking-tight max-w-xl">
          Compara con calma, <span className="text-luz">elige con alma.</span>
        </h1>
        <p className="mt-4 text-base md:text-[19px] leading-relaxed text-white/80 max-w-lg">
          Propiedades en Ica con papeles revisados, precio por m² y lo que pasa en cada zona: obras, universidades, carreteras y comercio.
        </p>
        <form action="/propiedades" className="mt-8 bg-white rounded-2xl p-2.5 grid grid-cols-2 md:grid-cols-[1.2fr_1fr_1fr_auto] gap-2 max-w-3xl shadow-2xl">
          <label className="relative col-span-2 md:col-span-1">
            <span className={etiqueta}>Distrito</span>
            <select name="distrito" defaultValue="" className={campo}>
              <option value="">Todo Ica</option>
              {distritos.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <label className="relative">
            <span className={etiqueta}>Tipo</span>
            <select name="tipo" defaultValue="" className={campo}>
              <option value="">Todos</option>
              {TIPOS.map((t) => <option key={t.v} value={t.v}>{t.t.replace(/s$/, '').replace('Locale', 'Local')}</option>)}
            </select>
          </label>
          <label className="relative">
            <span className={etiqueta}>Precio máximo</span>
            <select name="precio" defaultValue="" className={campo}>
              <option value="">Sin límite</option>
              {PRECIOS.map((p) => <option key={p} value={p}>S/ {p.toLocaleString('es-PE')}</option>)}
            </select>
          </label>
          <button type="submit" className={`${btnAzul} col-span-2 md:col-span-1 h-12 md:h-auto px-7 text-base gap-2`}>
            <Search className="w-4 h-4" /> Buscar
          </button>
        </form>
        <div className="flex flex-wrap gap-2.5 mt-5">
          {TIPOS.map((t) => (
            <Link key={t.v} href={`/propiedades?tipo=${t.v}`} className="rounded-full border-[1.5px] border-white/30 px-3.5 py-1.5 text-sm font-bold hover:border-luz hover:text-luz">
              {t.t}
            </Link>
          ))}
          <Link href="/propiedades?operacion=alquiler" className="rounded-full border-[1.5px] border-luz/60 text-luz px-3.5 py-1.5 text-sm font-bold hover:border-luz">
            En alquiler
          </Link>
        </div>
      </div>
    </section>
  )
}

export function CabezaDestacadas() {
  return (
    <Cabeza kick="Destacadas" titulo="Propiedades con papeles revisados">
      <Link href="/propiedades" className={btnLinea}>Ver todas las propiedades</Link>
    </Cabeza>
  )
}

const CAPAS = [
  { t: 'Obras públicas', i: Landmark, c: 'text-marca border-marca' },
  { t: 'Universidades', i: GraduationCap, c: 'text-marca border-marca' },
  { t: 'Carreteras', i: Route, c: '' },
  { t: 'Comercio', i: ShoppingBag, c: '' },
  { t: 'Turismo', i: Palmtree, c: '' },
  { t: 'Riesgos', i: TriangleAlert, c: 'text-alerta border-alerta' },
]

export function MapaTeaser() {
  return (
    <section className="bg-niebla py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8 grid md:grid-cols-[1fr_1.5fr] gap-9 items-center">
        <div>
          <Cabeza kick="Mapa de Ica" titulo="Mira qué se construye cerca antes de comprar" bajada="Obras públicas, universidades, carreteras, comercio y zonas de riesgo, con fuente y fecha. Y las propiedades encima." />
          <div className="flex flex-wrap gap-2 mt-5">
            {CAPAS.map(({ t, i: I, c }) => (
              <span key={t} className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] bg-white px-3 py-1.5 text-sm font-bold ${c || 'border-gray-200 text-noche'}`}>
                <I className="w-3.5 h-3.5" /> {t}
              </span>
            ))}
          </div>
          <Link href="/ica/mapa" className={`${btnAzul} mt-6`}>Abrir el mapa de Ica</Link>
        </div>
        <Link href="/ica/mapa" className="relative block rounded-2xl overflow-hidden border-[1.5px] border-gray-200 bg-[#E9EDF5]" aria-label="Abrir el mapa de Ica">
          <svg viewBox="0 0 700 430" className="block w-full h-auto">
            <path d="M0 300 C120 270 180 330 300 300 S520 220 700 260 V430 H0Z" fill="#DCE3EF" />
            <path d="M40 0 C120 110 180 190 300 230 S520 300 700 350" fill="none" stroke="#fff" strokeWidth="10" />
            <path d="M300 230 C350 160 420 120 520 40" fill="none" stroke="#fff" strokeWidth="6" />
            <ellipse cx="400" cy="180" rx="130" ry="80" fill="#D64545" fillOpacity=".07" stroke="#D64545" strokeDasharray="6 5" />
            <g fill="#1D3A9E"><circle cx="280" cy="170" r="9" /><circle cx="480" cy="230" r="9" /><circle cx="190" cy="280" r="9" /><circle cx="600" cy="140" r="9" /></g>
            <g fill="#1F9D61"><rect x="350" y="250" width="16" height="16" rx="3" /><rect x="230" y="100" width="16" height="16" rx="3" /><rect x="560" y="300" width="16" height="16" rx="3" /></g>
            <g fill="#0E1A3D"><path d="M430 290l10 -16l10 16z" /><path d="M130 190l10 -16l10 16z" /></g>
          </svg>
          <span className="absolute right-2.5 bottom-2.5 text-[11px] bg-noche/75 text-white px-2 py-0.5 rounded">Ilustración</span>
        </Link>
      </div>
    </section>
  )
}

// Zonas: cifras calculadas de lo publicado en MiPropiedad.pe (no del mercado)
export function Zonas({ lista }: { lista: Property[] }) {
  const porDistrito = new Map<string, { n: number; m2: number[] }>()
  for (const p of lista) {
    const z = porDistrito.get(p.district) ?? { n: 0, m2: [] }
    z.n++
    if (p.price && p.areaTotal) z.m2.push(p.price / p.areaTotal)
    porDistrito.set(p.district, z)
  }
  const zonas = [...porDistrito.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 8)
  if (zonas.length === 0) return null
  return (
    <section id="zonas" className="scroll-mt-16 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <Cabeza kick="Zonas" titulo="Conoce cada distrito de Ica" bajada="Precio por m² de lo publicado aquí y cuántas opciones hay en cada zona." />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-7">
          {zonas.map(([d, z]) => {
            const prom = z.m2.length ? Math.round(z.m2.reduce((a, b) => a + b, 0) / z.m2.length) : null
            return (
              <Link key={d} href={`/ica/${slugZona(d)}`} className="rounded-xl border-[1.5px] border-gray-200 p-4 md:p-5 hover:border-marca">
                <h3 className="font-bold text-noche">{d}</h3>
                <p className="text-[22px] font-bold text-noche mt-2.5">{prom ? `S/ ${prom.toLocaleString('es-PE')}` : 'S/ —'}</p>
                <p className="text-xs text-gray-500">por m², promedio publicado</p>
                <p className="text-[13px] font-bold text-marca mt-2">{z.n} {z.n === 1 ? 'propiedad' : 'propiedades'} →</p>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// Cifras de la región: SOLO dato oficial con fuente y fecha (src/content/ica-en-datos.ts).
// Si no hay ninguno cargado, la sección no aparece.
export function IcaEnDatos() {
  const datos = ICA_EN_DATOS.filter((d) => d.valor)
  if (!datos.length) return null
  return (
    <section className="bg-noche py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <Cabeza claro kick="Ica en datos" titulo="Lo que mueve el valor de la región" />
        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7 ${datos.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {datos.map((d) => (
            <div key={d.t} className="rounded-xl border-[1.5px] border-white/20 p-5 flex flex-col">
              <p className="text-2xl md:text-3xl font-bold text-white">{d.valor}</p>
              <p className="text-sm text-white/75 mt-1">{d.t}</p>
              <p className="text-xs text-white/50 mt-auto pt-3">
                Fuente: {d.url ? <a href={d.url} target="_blank" rel="noopener noreferrer" className="underline">{d.f}</a> : d.f}{d.fecha ? ` · ${d.fecha}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const PASOS = [
  { luz: 'bl' as const, t: '1 · Encuentra', d: 'Filtra por distrito, precio y papeles. Compara hasta 3.' },
  { luz: 'br' as const, t: '2 · Visita', d: 'Agenda la visita con un asesor que conoce la zona.' },
  { luz: 'tl' as const, t: '3 · Separa', d: 'Con la partida leída y los costos de cierre calculados.' },
  { luz: 'tr' as const, t: '4 · Recibe tus llaves', d: 'Firma informado. Vive tranquilo.' },
]
export function Pasos() {
  return (
    <section id="pasos" className="scroll-mt-16 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <Cabeza kick="Cómo comprar" titulo="4 pasos, sin sorpresas después de firmar" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-7">
          {PASOS.map((p) => (
            <div key={p.t} className="rounded-2xl border-[1.5px] border-gray-200 p-5 md:p-6">
              <VentanaPaso luz={p.luz} />
              <h3 className="text-lg font-bold text-noche mt-3.5">{p.t}</h3>
              <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Guias() {
  return (
    <section className="pb-12 md:pb-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <Cabeza kick="Guías" titulo="Antes de comprar, lee esto">
          <Link href="/guias" className={btnLinea}>Ver las guías</Link>
        </Cabeza>
        <div className="grid md:grid-cols-3 gap-4 mt-7">
          {GUIAS.map((g) => (
            <Link key={g.slug} href={`/guias/${g.slug}`} className="rounded-2xl bg-niebla p-6 hover:ring-2 hover:ring-marca">
              <p className="text-xs font-bold uppercase tracking-wider text-marca">{g.kicker}</p>
              <h3 className="text-lg font-bold text-noche mt-2 leading-snug">{g.titulo}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Vende() {
  return (
    <section className="pb-14 md:pb-20">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="bg-marca text-white rounded-2xl p-7 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">¿Vendes una propiedad o tienes un proyecto?</h2>
            <p className="text-white/80 mt-2">Publícala con ficha técnica y papeles revisados. Los interesados llegan a tu asesor.</p>
          </div>
          <Link href="/publica" className={`${btn} bg-white text-marca hover:bg-luz hover:text-noche shrink-0`}>Publica tu propiedad</Link>
        </div>
      </div>
    </section>
  )
}
