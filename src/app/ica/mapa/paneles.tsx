import Link from 'next/link'
import { ExternalLink, Loader2, MapPin } from 'lucide-react'
import { ESTADO_OBRA, type Obra } from '@/content/obras-ica'
import { BotonAlerta, type Criterios } from '@/components/site/boton-alerta'
import { textoKm } from '@/lib/distancias'
import type { Filtros } from '@/lib/filtros'
import { fechaCorta, getEstadoComercial, getPropertyTypeLabel } from '@/lib/property-utils'
import { TIPOS_ZONA } from '@/lib/zonas'
import { CAPAS, capa, svgCapa, type Capa } from './capas'
import type { Cercano } from './cerca'
import type { PrecioZona, PuntoPropiedad } from './mapa-ica'
import { MINIMO_M2, TRAMOS_M2 } from './precio-m2'

const soles = (n: number) => `S/ ${Number(n).toLocaleString('es-PE')}`
export const precio = (p: PuntoPropiedad) => soles(p.price) + (p.operationType === 'alquiler' ? ' al mes' : '')
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const Titulo = ({ children }: { children: React.ReactNode }) => <h2 className="text-lg font-semibold text-noche leading-tight pr-9">{children}</h2>

function Chips({ etiqueta, valor, opciones, onCambio }: { etiqueta: string; valor: string; opciones: [string, string][]; onCambio: (v: string) => void }) {
  return (
    <div role="group" aria-label={etiqueta}>
      <p className="text-xs text-gray-500 mb-1.5">{etiqueta}</p>
      <div className="flex flex-wrap gap-1.5">
        {opciones.map(([v, t]) => (
          <button key={v} type="button" aria-pressed={valor === v} onClick={() => onCambio(v)}
            className={`h-9 px-3 rounded-full text-[13px] font-medium border-[1.5px] ${valor === v ? 'bg-marca border-marca text-white' : 'bg-white border-gray-200 text-noche'}`}>
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

const TOPES = { venta: [80000, 150000, 250000, 400000], alquiler: [800, 1500, 3000, 5000] }

export function PanelBuscar({ filtros, onCambio, resultados, hayZona, onQuitarZona, onElegir, criterios, enlaceLista }: {
  filtros: Filtros; onCambio: (p: Partial<Filtros>) => void; resultados: PuntoPropiedad[]; hayZona: boolean
  onQuitarZona: () => void; onElegir: (p: PuntoPropiedad) => void; criterios: Criterios; enlaceLista: string
}) {
  const base = TOPES[filtros.operacion === 'alquiler' ? 'alquiler' : 'venta']
  // El precio que llega en el link siempre aparece como opción
  const topes = filtros.precio && !base.includes(filtros.precio) ? [...base, filtros.precio].sort((a, b) => a - b) : base
  const n = resultados.length
  return (
    <div className="space-y-4">
      <Titulo>{n} {n === 1 ? 'propiedad' : 'propiedades'} {hayZona ? 'en esta zona' : 'en el mapa'}</Titulo>
      {hayZona && <button type="button" onClick={onQuitarZona} className="text-sm font-medium text-marca !mt-1">Buscar en todo Ica</button>}
      <Chips etiqueta="Operación" valor={filtros.operacion} opciones={[['all', 'Todo'], ['venta', 'En venta'], ['alquiler', 'En alquiler']]}
        // El tope de venta no sirve para alquiler: se quita al cambiar
        onCambio={(operacion) => onCambio({ operacion, precio: null })} />
      <Chips etiqueta="Tipo" valor={filtros.tipo} onCambio={(tipo) => onCambio({ tipo })}
        opciones={[['all', 'Todos'], ...TIPOS_ZONA.map((t): [string, string] => [t.v, t.plural])]} />
      <Chips etiqueta="Precio máximo" valor={filtros.precio ? String(filtros.precio) : 'all'} onCambio={(v) => onCambio({ precio: v === 'all' ? null : Number(v) })}
        opciones={[['all', 'Cualquiera'], ...topes.map((p): [string, string] => [String(p), soles(p)])]} />
      <Chips etiqueta="Papeles" valor={filtros.legal} onCambio={(legal) => onCambio({ legal })}
        opciones={[['all', 'Todos'], ['Saneado', 'Saneado'], ['En Trámite', 'En trámite'], ['Posesión', 'Posesión']]} />
      <ul className="divide-y divide-gray-100 border-t border-gray-100">
        {resultados.slice(0, 30).map((p) => (
          <li key={p.slug}>
            <button type="button" onClick={() => onElegir(p)} className="w-full py-2.5 flex gap-3 text-left">
              {p.foto && <img src={p.foto} alt="" loading="lazy" className="w-16 h-12 rounded-lg object-cover shrink-0" />}
              <span className="min-w-0">
                <span className="block text-sm font-medium text-noche truncate">{p.titulo}</span>
                <span className="block text-[13px] text-gray-600">{precio(p)} · {p.district}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {n === 0 && <p className="text-sm text-gray-600">Todavía no hay nada publicado así. Déjanos tu celular y te avisamos cuando salga.</p>}
      <div className="flex flex-wrap items-center gap-3">
        <BotonAlerta criterios={criterios} texto="Avísame si sale algo aquí" />
        {!hayZona && n > 0 && <Link href={enlaceLista} className="text-sm font-medium text-marca">Ver en lista</Link>}
      </div>
    </div>
  )
}

// Fuera del componente: así solo baja al abrirse y no cada vez que se mueve el mapa
// Mueve solo el panel: scrollIntoView también corría el mapa de atrás
const aLaVista = (el: HTMLElement | null) => {
  const panel = el?.closest('.overflow-y-auto')
  if (el && panel) panel.scrollTop += Math.max(0, el.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom + 16)
}

// Interruptor: apagada se ve apagada, pero con su color y su letra normal, para que no parezca que no funciona
function BotonCapa({ t, detalle, fondo, icono, activa, onClick }: { t: string; detalle: React.ReactNode; fondo: string; icono: React.ReactNode; activa: boolean; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={activa} onClick={onClick}
      className={`flex min-w-0 min-h-11 items-center gap-2 rounded-xl border-[1.5px] px-2.5 py-1.5 text-[13px] leading-tight font-medium text-left text-noche hover:border-marca ${activa ? 'border-gray-300 bg-white' : 'border-gray-200 bg-niebla'}`}>
      <span className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-white" style={{ background: fondo }}>{icono}</span>
      <span className="flex-1 min-w-0 md:flex md:items-center md:gap-2">
        <span className="block md:flex-1">{t}</span>
        <span className="mt-1 md:mt-0 flex items-center justify-between gap-2">
          <span className="text-xs font-normal text-gray-500 whitespace-nowrap">{detalle}</span>
          <span aria-hidden className={`w-8 h-[18px] shrink-0 rounded-full p-0.5 transition-colors ${activa ? 'bg-marca' : 'bg-gray-400'}`}>
            <span className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${activa ? 'translate-x-3.5' : ''}`} />
          </span>
        </span>
      </span>
    </button>
  )
}

export function PanelCapas({ visibles, onAlternar, conteo, cargando, fuente, onReintentar, hayObras, m2, onM2, tipoM2, onTipoM2, precios, hayM2 }: {
  visibles: Record<Capa, boolean>; onAlternar: (c: Capa) => void; conteo: (c: Capa) => number | null; cargando: boolean
  fuente: string | null; onReintentar: () => void; hayObras: boolean
  m2: boolean; onM2: () => void; tipoM2: string; onTipoM2: (t: string) => void; precios: PrecioZona[]; hayM2: boolean
}) {
  const conDatos = precios.filter((p) => p.n >= MINIMO_M2).length
  const mejor = [...precios].sort((a, b) => b.n - a.n)[0]
  return (
    <div>
      <Titulo>¿Qué quieres ver?</Titulo>
      <p className="text-xs text-gray-600 mt-1">Toca una capa para encenderla o apagarla. Acerca el mapa y salen los nombres.</p>
      <div className="mt-3 grid grid-cols-2 md:grid-cols-1 gap-1.5">
        {CAPAS.filter((c) => c.id !== 'obras' || hayObras).map(({ id, t, color, I }) => (
          <BotonCapa key={id} t={t} fondo={color} icono={<I className="w-3.5 h-3.5" />} activa={visibles[id]} onClick={() => onAlternar(id)}
            detalle={id === 'carreteras' ? null : conteo(id) ?? (cargando ? <Loader2 className="w-3 h-3 animate-spin" /> : '—')} />
        ))}
        <BotonCapa t="Precio por m²" fondo="linear-gradient(90deg,#7F9BEB,#1D3A9E)" icono={<span className="text-[10px]">m²</span>} activa={m2} onClick={onM2}
          detalle={hayM2 ? null : 'Faltan datos'} />
      </div>
      {m2 && (
        <div ref={aLaVista} className="mt-2 rounded-xl bg-niebla p-3 space-y-2.5">
          {conDatos === 0 && (
            <p className="text-[13px] text-noche leading-snug">
              <b className="font-semibold">Todavía no se pinta ningún distrito.</b> Hacen falta {MINIMO_M2} publicaciones del mismo tipo en un distrito{mejor ? ` y el que más tiene es ${mejor.distrito}, con ${mejor.n}` : ' y de este tipo no hay ninguna'}. Se pinta solo al llegar a {MINIMO_M2}.
            </p>
          )}
          <Chips etiqueta="Precio por m² de" valor={tipoM2} opciones={TIPOS_ZONA.map((t): [string, string] => [t.v, t.plural])} onCambio={onTipoM2} />
          {conDatos > 0 && (
            <div className="flex gap-3 text-xs text-gray-600">
              {TRAMOS_M2.map((t) => <span key={t.t} className="flex items-center gap-1"><span className="w-3 h-3 rounded-full" style={{ background: t.fondo }} />{t.t}</span>)}
            </div>
          )}
          <p className="text-xs text-gray-600 leading-snug">Promedio del precio pedido en lo publicado aquí, no del precio de venta final.{conDatos > 0 && ` Solo se pinta un distrito con ${MINIMO_M2} publicaciones o más del mismo tipo.`}</p>
        </div>
      )}
      {fuente || cargando ? (
        <p className="text-[11px] text-gray-500 mt-3 leading-snug">{fuente ?? 'Cargando lugares de OpenStreetMap…'}. Puede faltar algún lugar.</p>
      ) : (
        <p className="text-[13px] text-noche mt-3">No cargaron los lugares ni las carreteras. <button type="button" onClick={onReintentar} className="font-medium text-marca">Reintentar</button></p>
      )}
    </div>
  )
}

export function PanelPropiedad({ p, cercanos, cargando }: { p: PuntoPropiedad; cercanos: Cercano[] | null; cargando: boolean }) {
  const estado = getEstadoComercial(p.estado)
  return (
    <div>
      <div className="flex gap-3 pr-9">
        {p.foto && <img src={p.foto} alt="" className="w-24 h-[72px] rounded-lg object-cover shrink-0" />}
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-noche leading-tight">{p.titulo}</h2>
          <p className="text-[15px] font-semibold text-marca mt-0.5">{precio(p)}</p>
          <p className="text-xs text-gray-600">{getPropertyTypeLabel(p.propertyType)} · {p.district}{estado.valor !== 'disponible' && ` · ${estado.label}`}</p>
        </div>
      </div>
      <Link href={`/propiedades/${p.slug}`} className="mt-3 h-11 rounded-xl bg-marca text-white text-sm font-medium flex items-center justify-center">Ver ficha</Link>
      <h3 className="mt-4 font-semibold text-noche">¿Qué hay cerca?</h3>
      {cercanos ? (
        <>
          <ul className="mt-1 divide-y divide-gray-100">
            {cercanos.map((c) => (
              <li key={c.que} className="py-2 flex items-baseline justify-between gap-3">
                <span className="min-w-0"><span className="block text-xs text-gray-500">{c.que}</span><span className="block text-sm text-noche">{c.nombre}</span></span>
                <b className="font-medium text-sm text-noche whitespace-nowrap">{textoKm(c.d)}</b>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-gray-500 mt-2 leading-snug">
            {p.aproximada ? `Sin ubicación exacta: medido desde el centro de ${p.district}. ` : ''}Distancia en línea recta; por calle es más. Fuente: OpenStreetMap; puede faltar algún lugar.
          </p>
        </>
      ) : (
        <p className="text-sm text-gray-600 mt-1">{cargando ? 'Midiendo distancias…' : 'No se pudieron medir las distancias. Vuelve a intentar en un momento.'}</p>
      )}
    </div>
  )
}

const Sello = ({ o }: { o: Obra }) => (
  <span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style={{ background: ESTADO_OBRA[o.estado].color }}>{ESTADO_OBRA[o.estado].t}</span>
)

export function PanelObras({ obras, onVer }: { obras: Obra[]; onVer: (o: Obra) => void }) {
  return (
    <div>
      <Titulo>Obras y proyectos públicos</Titulo>
      <p className="text-xs text-gray-600 mt-1">El estado es el de la fecha de cada fuente.</p>
      <ul className="mt-2 divide-y divide-gray-100">
        {obras.map((o) => (
          <li key={o.id} className="py-3">
            <div className="flex flex-wrap gap-1.5"><Sello o={o} />{!o.aprobada && <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-luz text-noche">Por aprobar</span>}</div>
            <p className="mt-1 text-sm font-medium text-noche leading-snug">{o.nombre}</p>
            <p className="text-[13px] text-gray-600">{o.lugar} · {o.monto}</p>
            {o.avance && <p className="text-[13px] text-gray-600">{o.avance}</p>}
            <p className="text-xs text-gray-500 mt-0.5">{o.entidad}</p>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium text-marca">
              <a href={o.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">{o.fuente}, {fechaCorta(o.fecha)} <ExternalLink className="w-3 h-3" /></a>
              {o.fuenteMonto && <a href={o.fuenteMonto.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">{o.fuenteMonto.t} <ExternalLink className="w-3 h-3" /></a>}
              {o.coord && <button type="button" onClick={() => onVer(o)} className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> Ver en el mapa</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export type Tocado = { capa: Capa; id: string; nombre: string; punto: [number, number]; d: number }
export const MAXIMO_LISTA = 6

// Lo que hay en el punto tocado. Con «abrir», las obras y propiedades de la lista llevan a su detalle
export function listaLugares(lugares: Tocado[], abrir: ((t: Tocado) => void) | null) {
  const caja = document.createElement('div')
  caja.style.cssText = 'font-family:inherit;color:#0E1A3D;line-height:1.3;display:grid;gap:10px'
  for (const t of lugares.slice(0, MAXIMO_LISTA)) {
    const conDetalle = abrir && lugares.length > 1 && (t.capa === 'obras' || t.capa === 'propiedades')
    const fila = document.createElement(conDetalle ? 'button' : 'div')
    fila.style.cssText = 'display:flex;align-items:flex-start;gap:8px;text-align:left'
    // La categoría va solo como ícono; el nombre queda para lectores de pantalla y al dejar el mouse encima
    fila.innerHTML = `<span role="img" aria-label="${capa(t.capa).t}" title="${capa(t.capa).t}" style="flex:none;width:22px;height:22px">${svgCapa(t.capa).replace('width="48" height="48"', 'width="22" height="22"')}</span>` +
      `<span style="font-size:14px;font-weight:500;padding-top:2px">${esc(t.nombre)}${conDetalle ? '<span style="display:block;font-size:12px;color:#1D3A9E">Ver detalle</span>' : ''}</span>`
    if (conDetalle) fila.addEventListener('click', () => abrir(t))
    caja.append(fila)
  }
  if (lugares.length > MAXIMO_LISTA) {
    const mas = document.createElement('div')
    mas.style.cssText = 'font-size:12px;color:#5B6478'
    mas.textContent = `y ${lugares.length - MAXIMO_LISTA} más. Acerca el mapa para verlos por separado.`
    caja.append(mas)
  }
  return caja
}

// La misma obra, en la ventana que se abre al tocar su punto
export function detalleObra(o: Obra) {
  const e = ESTADO_OBRA[o.estado]
  return `<div style="font-family:inherit;color:#0E1A3D;font-size:13px;line-height:1.35">` +
    `<span style="display:inline-block;background:${e.color};color:#fff;font-size:11px;font-weight:500;border-radius:99px;padding:2px 8px">${e.t}</span>` +
    `<b style="display:block;font-size:14px;font-weight:600;margin-top:6px">${esc(o.nombre)}</b>` +
    `<div style="margin-top:4px">${esc(o.monto)}</div>` +
    (o.avance ? `<div>${esc(o.avance)}</div>` : '') +
    `<div style="color:#5B6478;font-size:12px;margin-top:4px">${esc(o.entidad)}</div>` +
    `<a href="${esc(o.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:4px;color:#1D3A9E;font-weight:500">${esc(o.fuente)}, ${fechaCorta(o.fecha)}</a>` +
    (o.exacta ? '' : `<div style="color:#5B6478;font-size:11px;margin-top:4px">Punto referencial, no el lugar exacto de la obra.</div>`) +
    `</div>`
}
