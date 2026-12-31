'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { GeoJSONSource, LngLatBounds, Map as MLMap, Marker, SymbolLayerSpecification } from 'maplibre-gl'
import { Construction, Layers, Loader2, Search, SearchCheck, X } from 'lucide-react'
import { CENTRO_DISTRITO, CENTRO_ICA } from '@/lib/ica-geo'
import { km, type Punto } from '@/lib/distancias'
import { cumple, escribirFiltros, type Filtros } from '@/lib/filtros'
import type { TipoLugar } from '@/lib/capas-osm'
import type { Obra } from '@/content/obras-ica'
import { BotonAlerta, type Criterios } from '@/components/site/boton-alerta'
import { CAPAS, CAPAS_LUGAR, capa, imagenCapa, type Capa, type CapaLugar } from './capas'
import { loMasCercano } from './cerca'
import { PanelBuscar, PanelCapas, PanelObras, PanelPropiedad, detalleObra, listaLugares, MAXIMO_LISTA, precio, type Tocado } from './paneles'
import { MINIMO_M2, tramoM2, TRAMOS_M2 } from './precio-m2'

export type PuntoPropiedad = {
  slug: string
  titulo: string
  price: number
  district: string
  propertyType: string
  operationType: string
  statusLegal: string
  areaTotal: number
  foto: string
  estado: string
  aproximada: boolean
  coord: Punto
  // Punto desde donde se miden las distancias (el centro del distrito si no hay ubicación exacta)
  referencia: Punto
}
export type PrecioZona = { tipo: string; distrito: string; coord: Punto; n: number; prom: number }
export type Capas = { fuente: string; fecha: string; lugares: Record<TipoLugar, GeoJSON.FeatureCollection>; carreteras: GeoJSON.FeatureCollection }
export type Zona = { o: number; s: number; e: number; n: number }
type Panel = 'buscar' | 'capas' | 'obras' | 'propiedad' | null

// Mapa base libre (OpenFreeMap, datos de OpenStreetMap)
const ESTILO = 'https://tiles.openfreemap.org/styles/positron'
// Respaldo si OpenFreeMap no responde: teselas estándar de OpenStreetMap
const RESPALDO = {
  version: 8 as const,
  sources: { osm: { type: 'raster' as const, tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© colaboradores de OpenStreetMap' } },
  layers: [{ id: 'osm', type: 'raster' as const, source: 'osm' }],
}
// El «worker» del mapa se sirve desde nuestro dominio (lo copia scripts/copiar-worker-mapa.mjs)
const WORKER = '/maplibre/maplibre-gl-worker.js'
const ESPERA_MS = 10000
// Con el mapa más alejado que esto, «aquí» ya es todo Ica
const RADIO_MAXIMO_KM = 25

const VACIO: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] }
// Nombres escritos junto a cada punto: los lugares grandes desde lejos, los demás al acercarse. Donde no entran, MapLibre los omite
const NOMBRES_DESDE: Record<CapaLugar | 'obras', number> = { centro_comercial: 12, universidad: 12.5, turismo: 11, obras: 11, salud: 13, comercio: 14, colegio: 14.5 }
const NOMBRE: SymbolLayerSpecification['layout'] = {
  'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 11, 15, 13], 'text-max-width': 9, 'text-padding': 1,
  'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 1.4, 'text-justify': 'auto',
}
const enZona = ([x, y]: Punto, z: Zona) => x >= z.o && x <= z.e && y >= z.s && y <= z.n
const aZona = (b: LngLatBounds): Zona => ({ o: b.getWest(), s: b.getSouth(), e: b.getEast(), n: b.getNorth() })

// La zona a la vista en palabras: «cerca de Parcona, 2 km a la redonda»
function describirZona(z: Zona): Criterios['zona'] {
  const centro: Punto = [(z.o + z.e) / 2, (z.s + z.n) / 2]
  const radio = Math.min(km([z.o, centro[1]], [z.e, centro[1]]), km([centro[0], z.s], [centro[0], z.n])) / 2
  if (radio > RADIO_MAXIMO_KM) return null
  // Si dos distritos quedan casi a la misma distancia se nombran los dos: el límite exacto no lo tenemos
  const [a, b] = Object.entries(CENTRO_DISTRITO).map(([d, c]) => ({ d, km: km(centro, c) })).sort((x, y) => x.km - y.km)
  const nombre = b.km < a.km * 1.5 ? `${a.d} y ${b.d}` : a.d
  return { nombre, centro, radioKm: Math.max(1, Math.round(radio)) }
}

export function MapaIca({ propiedades, obras, precios, filtrosIniciales }: { propiedades: PuntoPropiedad[]; obras: Obra[]; precios: PrecioZona[]; filtrosIniciales: Filtros }) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<MLMap | null>(null)
  const volando = useRef(false)
  const lib = useRef<typeof import('maplibre-gl') | null>(null)
  const [visibles, setVisibles] = useState(() => Object.fromEntries(CAPAS.map((c) => [c.id, c.inicial])) as Record<Capa, boolean>)
  const [capas, setCapas] = useState<Capas | null>(null)
  const [cargando, setCargando] = useState(true)
  const [panel, setPanel] = useState<Panel>(null)
  const [base, setBase] = useState<'cargando' | 'listo' | 'fallo'>('cargando')
  const [intento, setIntento] = useState(0)
  const [sinCalles, setSinCalles] = useState(false)
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const [zona, setZona] = useState<Zona | null>(null) // la que eligió con «Buscar en esta zona»
  const [vista, setVista] = useState<Zona | null>(null) // la que se ve ahora
  const [movido, setMovido] = useState(false)
  const [elegida, setElegida] = useState<PuntoPropiedad | null>(null)
  const [m2, setM2] = useState(false)
  const [tipoM2, setTipoM2] = useState('terreno')

  const filtradas = useMemo(() => propiedades.filter((p) => cumple(p, filtros)), [propiedades, filtros])
  const resultados = useMemo(() => (zona ? filtradas.filter((p) => enZona(p.coord, zona)) : filtradas), [filtradas, zona])
  const cercanos = useMemo(() => (elegida && capas ? loMasCercano(elegida.referencia, capas) : null), [elegida, capas])
  const preciosTipo = useMemo(() => precios.filter((p) => p.tipo === tipoM2), [precios, tipoM2])

  // En computadora el panel arranca abierto; en celular primero se ve el mapa
  useEffect(() => { if (window.matchMedia('(min-width: 768px)').matches) setPanel('capas') }, []) // eslint-disable-line react-hooks/set-state-in-effect

  // Capas de OpenStreetMap: se piden aparte del mapa base, para que un fallo no bloquee al otro
  const pedirCapas = useCallback(() => {
    fetch('/api/mapa/capas')
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); setCapas(d as Capas) })
      .catch(() => setCapas(null))
      .finally(() => setCargando(false))
  }, [])
  useEffect(() => pedirCapas(), [pedirCapas])

  const elegir = useCallback((p: PuntoPropiedad) => {
    setElegida(p)
    setPanel('propiedad')
    volando.current = true
    mapa.current?.flyTo({ center: p.coord, zoom: Math.max(mapa.current.getZoom(), 13), offset: window.innerWidth < 768 ? [0, -130] : [0, 0] })
  }, [])

  useEffect(() => {
    let vivo = true
    let reloj: ReturnType<typeof setTimeout> | undefined
    ;(async () => {
      const mod = await import('maplibre-gl')
      const maplibregl = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod
      if (!vivo || !caja.current) return
      lib.current = maplibregl
      maplibregl.setWorkerUrl(new URL(WORKER, location.origin).href)
      const m = new maplibregl.Map({ container: caja.current, style: ESTILO, center: CENTRO_ICA, zoom: 11.2, attributionControl: { compact: true } })
      mapa.current = m
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
      setVista(aZona(m.getBounds()))
      const lugar = () => `${m.getCenter().toArray().map((n) => n.toFixed(5))} ${m.getZoom().toFixed(2)}`
      let antes = lugar()
      m.on('moveend', () => {
        setVista(aZona(m.getBounds()))
        // Solo si lo movió la persona: no cuando el mapa vuela a una propiedad ni cuando cambia de tamaño
        if (!volando.current && lugar() !== antes) setMovido(true)
        volando.current = false
        antes = lugar()
      })

      // Si OpenFreeMap no responde, se pasa al respaldo; si tampoco, se avisa
      let respaldo = false
      const pasarARespaldo = () => {
        if (respaldo || m.loaded()) return
        respaldo = true
        m.setStyle(RESPALDO)
        reloj = setTimeout(() => { if (vivo && !m.loaded()) setBase('fallo') }, ESPERA_MS)
      }
      reloj = setTimeout(pasarARespaldo, ESPERA_MS)
      let fallosTesela = 0
      m.on('error', (e) => {
        const msg = String((e as unknown as { error?: Error }).error?.message ?? '')
        if (/worker/i.test(msg)) { setBase('fallo'); return }
        if (!m.isStyleLoaded()) { pasarARespaldo(); return }
        // Teselas que no llegan: se avisa, pero los puntos siguen a la vista
        if ((e as unknown as { tile?: unknown }).tile && ++fallosTesela >= 3) setSinCalles(true)
      })

      m.on('load', async () => {
        clearTimeout(reloj)
        // El estilo muestra el nombre de las calles chicas recién desde el acercamiento 15; los datos lo traen desde el 14
        if (m.getLayer('highway-name-minor')) m.setLayerZoomRange('highway-name-minor', 14, 24)
        const conIcono = [...CAPAS_LUGAR, 'obras' as const]
        await Promise.all(conIcono.map(async (c) => m.addImage(`punto-${c}`, await imagenCapa(c), { pixelRatio: 2 })))
        if (!vivo) return
        m.addSource('carreteras', { type: 'geojson', data: VACIO })
        m.addLayer({ id: 'carreteras', type: 'line', source: 'carreteras', paint: { 'line-color': '#0E1A3D', 'line-opacity': 0.45, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.2, 14, 4] } })
        // El mapa de respaldo no trae letras: ahí los nombres salen solo al tocar
        const letras = !!m.getStyle().glyphs
        for (const c of conIcono) m.addSource(c, { type: 'geojson', data: VACIO })
        // Los nombres van debajo de todos los íconos: así se acomodan esquivándolos
        if (letras) for (const c of conIcono) {
          m.addLayer({
            id: `nombre-${c}`, type: 'symbol', source: c, minzoom: NOMBRES_DESDE[c],
            layout: { ...NOMBRE, 'text-field': ['get', 'nombre'] },
            // El color ya lo da el ícono: el nombre va en un solo tono para que la pantalla no se sature
            paint: { 'text-color': '#2B3654', 'text-halo-color': '#fff', 'text-halo-width': 1.6 },
          })
        }
        for (const c of conIcono) {
          m.addLayer({
            id: c, type: 'symbol', source: c,
            layout: {
              'icon-image': `punto-${c}`, 'icon-allow-overlap': true, 'icon-padding': 0,
              'icon-size': c === 'obras' ? ['interpolate', ['linear'], ['zoom'], 8, 0.8, 14, 1.2] : ['interpolate', ['linear'], ['zoom'], 8, 0.45, 11, 0.7, 14, 1.1],
            },
          })
        }
        // Ciudades y pueblos primero: sus nombres ubican a la persona y no deben perderse entre los puntos
        for (const l of m.getStyle().layers) if (l.type === 'symbol' && l['source-layer'] === 'place' && /city|town|village/.test(l.id)) m.moveLayer(l.id)
        // Líneas punteadas hacia lo que hay cerca de la propiedad elegida
        m.addSource('cerca', { type: 'geojson', data: VACIO })
        m.addLayer({ id: 'cerca', type: 'line', source: 'cerca', paint: { 'line-color': '#1D3A9E', 'line-width': 2, 'line-dasharray': [2, 2] } })
        m.addSource('propiedades', { type: 'geojson', data: VACIO })
        m.addLayer({ id: 'propiedades', type: 'circle', source: 'propiedades', paint: { 'circle-color': ['match', ['get', 'estado'], 'vendida', '#9AA3B5', '#1D3A9E'], 'circle-radius': 11, 'circle-stroke-color': '#FFC861', 'circle-stroke-width': 3 } })
        if (letras) m.addLayer({ id: 'propiedades-precio', type: 'symbol', source: 'propiedades', layout: { ...NOMBRE, 'text-font': ['Noto Sans Bold'], 'text-field': ['get', 'precio'], 'text-size': 14, 'text-radial-offset': 1.2, 'text-allow-overlap': true }, paint: { 'text-color': '#1D3A9E', 'text-halo-color': '#fff', 'text-halo-width': 2 } })

        // Lo que hay alrededor de donde se tocó, de lo más cercano a lo más lejano. No hace falta acertarle al punto
        const alrededor = ({ x, y }: { x: number; y: number }, r: number): Tocado[] => {
          const vistos = new Set<string>()
          // Tocar el nombre escrito vale igual que tocar su punto
          const nombre = letras ? m.queryRenderedFeatures([x, y], { layers: conIcono.map((c) => `nombre-${c}`) }).slice(0, 1) : []
          const encima = nombre.length ? m.queryRenderedFeatures([x, y], { layers: ['propiedades', ...conIcono] }) : []
          return (nombre.length && !encima.length ? nombre : m.queryRenderedFeatures([[x - r, y - r], [x + r, y + r]], { layers: ['propiedades', ...conIcono] }))
            .map((f) => {
              const id = f.layer.id.replace('nombre-', '') as Tocado['capa']
              const punto = (f.geometry as GeoJSON.Point).coordinates as Punto
              const q = m.project(punto)
              return { capa: id, id: String(f.properties.id ?? f.properties.slug ?? ''), nombre: String(f.properties.nombre || capa(id).t), punto, d: Math.hypot(q.x - x, q.y - y) }
            })
            .sort((a, b) => a.d - b.d)
            .filter((t) => { const k = `${t.capa} ${t.nombre}`; return !vistos.has(k) && vistos.add(k) })
        }
        const abrir = (t: Tocado) => {
          const o = t.capa === 'obras' && obras.find((x) => x.id === t.id)
          const p = t.capa === 'propiedades' && propiedades.find((x) => x.slug === t.id)
          if (p) { elegir(p); popup.remove(); return }
          popup.setLngLat(t.punto)
          if (o) popup.setHTML(detalleObra(o)); else popup.setDOMContent(listaLugares([t], abrir))
          popup.addTo(m)
        }
        // Se cierra a mano al tocar: con closeOnClick, tocar otro lugar cerraba la ventana nueva junto con la anterior
        const popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, maxWidth: '290px', offset: 14 })
        const aviso = new maplibregl.Popup({ closeButton: false, closeOnClick: false, maxWidth: '260px', offset: 14, className: 'pointer-events-none' })
        const dedo = window.matchMedia('(pointer: coarse)').matches
        m.on('click', (e) => {
          aviso.remove()
          popup.remove()
          const cerca = alrededor(e.point, dedo ? 24 : 14)
          // Una propiedad tocada de lleno gana siempre; si hay varios lugares pegados, se listan todos
          const propiedad = cerca.find((t) => t.capa === 'propiedades' && t.d <= 16)
          if (propiedad || cerca.length === 1) { abrir(propiedad ?? cerca[0]); return }
          // Un montón de puntos juntos: en vez de una lista larga, el mapa se acerca hasta separarlos
          if (cerca.length > MAXIMO_LISTA && m.getZoom() < 16) {
            m.flyTo({ center: e.lngLat, zoom: Math.min(16, m.getZoom() + 2) })
            return
          }
          if (cerca.length) { popup.setLngLat(cerca[0].punto).setDOMContent(listaLugares(cerca, abrir)).addTo(m); return }
          const via = m.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ['carreteras'] }).find((f) => f.properties.nombre)
          if (via) popup.setLngLat(e.lngLat).setDOMContent(listaLugares([{ capa: 'carreteras', id: '', nombre: String(via.properties.nombre), punto: [e.lngLat.lng, e.lngLat.lat], d: 0 }], abrir)).addTo(m)
        })
        // En computadora el nombre sale al pasar el mouse, sin hacer clic
        if (!dedo) {
          let ultimo = ''
          const quitar = () => { ultimo = ''; aviso.remove(); m.getCanvas().style.cursor = '' }
          m.on('mousemove', (e) => {
            if (e.originalEvent.buttons) return
            const cerca = alrededor(e.point, 12)
            if (!cerca.length) { if (ultimo) quitar(); return }
            const clave = cerca.map((t) => t.capa + t.nombre).join()
            if (clave === ultimo) return
            ultimo = clave
            m.getCanvas().style.cursor = 'pointer'
            if (popup.isOpen()) { aviso.remove(); if (popup.getLngLat().toArray().join() === cerca[0].punto.join()) return }
            aviso.setLngLat(cerca[0].punto).setDOMContent(listaLugares(cerca, null)).addTo(m)
          })
          m.on('mouseout', quitar)
          m.on('movestart', quitar)
        }
        setBase('listo')
      })
    })()
    return () => { vivo = false; clearTimeout(reloj); mapa.current?.remove(); mapa.current = null }
  }, [propiedades, obras, elegir, intento])

  const datos = useCallback((id: string, data: GeoJSON.FeatureCollection) => {
    (mapa.current?.getSource(id) as GeoJSONSource | undefined)?.setData(data)
  }, [])

  // Lugares y carreteras
  useEffect(() => {
    if (base !== 'listo' || !capas) return
    for (const c of CAPAS_LUGAR) datos(c, capas.lugares[c])
    datos('carreteras', capas.carreteras)
  }, [base, capas, datos])

  useEffect(() => {
    if (base !== 'listo') return
    datos('obras', { type: 'FeatureCollection', features: obras.filter((o) => o.coord).map((o) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: o.coord! }, properties: { id: o.id, nombre: o.nombre } })) })
  }, [base, obras, datos])

  // Propiedades: solo las que cumplen los filtros (y la zona, si eligió una)
  useEffect(() => {
    if (base !== 'listo') return
    datos('propiedades', { type: 'FeatureCollection', features: resultados.map((p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p.coord }, properties: { slug: p.slug, estado: p.estado, nombre: p.titulo, precio: precio(p) } })) })
  }, [base, resultados, datos])

  // Líneas a lo más cercano
  useEffect(() => {
    if (base !== 'listo') return
    const ver = panel === 'propiedad' && elegida && cercanos
    datos('cerca', ver ? { type: 'FeatureCollection', features: cercanos.map((c) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: [elegida.coord, c.punto] }, properties: {} })) } : VACIO)
  }, [base, panel, elegida, cercanos, datos])

  // Prende o apaga cada capa. También al terminar de cargar o al reintentar
  useEffect(() => {
    const m = mapa.current
    if (base !== 'listo' || !m) return
    for (const { id } of CAPAS) for (const l of [id, `nombre-${id}`]) if (m.getLayer(l)) m.setLayoutProperty(l, 'visibility', visibles[id] ? 'visible' : 'none')
    if (m.getLayer('propiedades-precio')) m.setLayoutProperty('propiedades-precio', 'visibility', visibles.propiedades ? 'visible' : 'none')
  }, [visibles, base])

  // Precio por m²: color solo donde hay suficientes publicaciones; en gris, las que no llegan
  useEffect(() => {
    const m = mapa.current
    if (base !== 'listo' || !m || !lib.current || !m2) return
    const conDato = preciosTipo.filter((p) => p.n >= MINIMO_M2).map((p) => p.prom)
    const marcas: Marker[] = preciosTipo.map((p) => {
      const t = tramoM2(p.prom, conDato)
      const el = document.createElement('div')
      const ok = p.n >= MINIMO_M2
      el.className = 'rounded-full px-3 py-1.5 text-center font-medium shadow-lg border-2 border-white leading-tight pointer-events-none'
      el.style.background = ok ? TRAMOS_M2[t].fondo : '#E5E7EB'
      el.style.color = ok ? TRAMOS_M2[t].letra : '#5B6478'
      const [a, b] = [document.createElement('div'), document.createElement('div')]
      a.style.fontSize = '11px'; b.style.fontSize = ok ? '14px' : '11px'
      a.textContent = p.distrito
      b.textContent = ok ? `S/ ${p.prom.toLocaleString('es-PE')}/m²` : `faltan datos (${p.n} de ${MINIMO_M2})`
      el.append(a, b)
      return new lib.current!.Marker({ element: el, anchor: 'bottom', offset: [0, -14] }).setLngLat(p.coord).addTo(m)
    })
    return () => marcas.forEach((x) => x.remove())
  }, [base, m2, preciosTipo])

  const reintentar = () => { setBase('cargando'); setSinCalles(false); setIntento((n) => n + 1) }
  const buscarAqui = () => {
    if (!vista) return
    setZona(vista); setMovido(false); setPanel('buscar')
  }
  const verObra = (o: Obra) => {
    if (!o.coord) return
    setVisibles((v) => ({ ...v, obras: true }))
    if (window.innerWidth < 768) setPanel(null)
    volando.current = true
    mapa.current?.flyTo({ center: o.coord, zoom: 12.5 })
  }

  // «Aquí» es lo que se ve en el mapa; en el panel de búsqueda, la zona que eligió
  const criterios = (z: Zona | null): Criterios => ({
    operacion: filtros.operacion === 'all' ? undefined : filtros.operacion,
    tipo: filtros.tipo === 'all' ? undefined : filtros.tipo,
    precioMax: filtros.precio,
    legal: filtros.legal === 'all' ? undefined : filtros.legal,
    zona: z ? describirZona(z) : null,
  })
  const nFiltros = [filtros.operacion !== 'all', filtros.tipo !== 'all', filtros.legal !== 'all', !!filtros.precio, !!zona].filter(Boolean).length
  const conteo = (id: Capa): number | null => {
    if (id === 'propiedades') return resultados.length
    if (id === 'obras') return obras.length
    if (!capas) return null
    return id === 'carreteras' ? capas.carreteras.features.length : capas.lugares[id].features.length
  }

  const boton = (id: Exclude<Panel, 'propiedad' | null>, t: string, I: typeof Layers, n = 0) => (
    <button type="button" aria-pressed={panel === id} onClick={() => setPanel(panel === id ? null : id)}
      className={`h-11 px-3.5 rounded-xl shadow-lg border font-medium text-sm flex items-center gap-1.5 ${panel === id ? 'bg-marca border-marca text-white' : 'bg-white border-gray-200 text-noche'}`}>
      <I className="w-4 h-4" /> {t}
      {n > 0 && <span className={`min-w-5 h-5 px-1 rounded-full text-[11px] flex items-center justify-center ${panel === id ? 'bg-white text-marca' : 'bg-marca text-white'}`}>{n}</span>}
    </button>
  )

  return (
    <div className="relative flex-1 min-h-0 overflow-hidden">
      {/* MapLibre pone position:relative al contenedor: por eso va dentro de una caja absoluta con alto propio */}
      <div className="absolute inset-0 bg-niebla"><div ref={caja} className="w-full h-full" /></div>
      {base === 'cargando' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="flex items-center gap-2 text-sm font-medium text-gray-500"><Loader2 className="w-4 h-4 animate-spin" /> Cargando el mapa…</p>
        </div>
      )}
      {base === 'fallo' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-6">
          <div className="max-w-sm text-center bg-white rounded-2xl border border-gray-200 shadow-xl p-6">
            <p className="font-medium text-noche">El mapa no cargó</p>
            <p className="text-sm text-gray-600 mt-1">El servicio del mapa no respondió. Revisa tu conexión y vuelve a intentar, o mira las propiedades en lista.</p>
            <div className="mt-4 flex gap-2 justify-center">
              <button type="button" onClick={reintentar} className="h-10 px-4 rounded-lg bg-marca text-white text-sm font-medium">Reintentar</button>
              <Link href="/propiedades" className="h-10 px-4 rounded-lg border-[1.5px] border-marca text-marca text-sm font-medium inline-flex items-center">Ver en lista</Link>
            </div>
          </div>
        </div>
      )}

      {/* Botones de arriba */}
      <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap gap-2 pointer-events-none [&>*]:pointer-events-auto">
        {boton('buscar', 'Buscar', Search, nFiltros)}
        {boton('capas', 'Capas', Layers)}
        {obras.length > 0 && boton('obras', 'Obras', Construction)}
        {movido && base === 'listo' && (
          <button type="button" onClick={buscarAqui} className="h-11 px-4 rounded-xl shadow-lg bg-luz text-noche font-medium text-sm flex items-center gap-1.5">
            <SearchCheck className="w-4 h-4" /> Buscar en esta zona
          </button>
        )}
        {base === 'listo' && sinCalles && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-lg px-4 py-2 flex items-center gap-3 text-sm">
            <span className="text-noche">No cargó el mapa de calles.</span>
            <button type="button" onClick={reintentar} className="font-medium text-marca shrink-0">Reintentar</button>
          </div>
        )}
      </div>

      {/* Panel: tarjeta a la izquierda en computadora, hoja desde abajo en celular */}
      {panel && (
        <section aria-label="Panel del mapa" className="absolute z-10 inset-x-0 bottom-0 max-h-[58%] rounded-t-2xl md:inset-x-auto md:left-3 md:top-[68px] md:bottom-3 md:h-fit md:max-w-[340px] md:w-[340px] md:rounded-2xl bg-white shadow-xl border border-gray-200 flex flex-col overflow-hidden md:max-h-[calc(100%-80px)]">
          <button type="button" onClick={() => setPanel(null)} aria-label="Cerrar panel" className="absolute right-2 top-2 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 text-gray-500"><X className="w-5 h-5" /></button>
          <div key={`${panel} ${panel === 'propiedad' ? elegida?.slug : ''}`} className="overflow-y-auto p-4">
            {panel === 'buscar' && (
              <PanelBuscar filtros={filtros} onCambio={(p) => setFiltros((f) => ({ ...f, ...p }))} resultados={resultados} hayZona={!!zona}
                onQuitarZona={() => setZona(null)} onElegir={elegir} criterios={criterios(zona ?? vista)} enlaceLista={`/propiedades?${escribirFiltros(filtros, '')}`} />
            )}
            {panel === 'capas' && (
              <PanelCapas visibles={visibles} onAlternar={(c) => setVisibles((v) => ({ ...v, [c]: !v[c] }))} conteo={conteo} cargando={cargando}
                fuente={capas ? `${capas.fuente} · consultado el ${capas.fecha}` : null} onReintentar={() => { setCargando(true); pedirCapas() }}
                hayObras={obras.length > 0} m2={m2} onM2={() => setM2((x) => !x)} tipoM2={tipoM2} onTipoM2={setTipoM2} precios={preciosTipo} hayM2={precios.some((p) => p.n >= MINIMO_M2)} />
            )}
            {panel === 'obras' && <PanelObras obras={obras} onVer={verObra} />}
            {panel === 'propiedad' && elegida && <PanelPropiedad p={elegida} cercanos={cercanos} cargando={cargando} />}
          </div>
        </section>
      )}

      {/* «Avísame»: siempre a la mano cuando no hay un panel tapando el mapa */}
      {base === 'listo' && (
        <div className={`absolute z-[5] bottom-16 max-[350px]:bottom-36 left-3 md:bottom-8 md:left-1/2 md:-translate-x-1/2 ${panel ? 'hidden md:block' : ''}`}>
          <BotonAlerta criterios={criterios(vista)} texto="Avísame de propiedades en esta zona"
            className="inline-flex items-center justify-center gap-2 h-12 px-4 sm:px-5 rounded-full font-medium text-sm bg-marca text-white shadow-xl whitespace-nowrap hover:bg-marca-hover" />
        </div>
      )}
    </div>
  )
}

