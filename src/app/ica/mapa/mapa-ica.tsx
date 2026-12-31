'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Map as MLMap, GeoJSONSource } from 'maplibre-gl'
import { GraduationCap, ShoppingBag, Route, Home, Layers, X, Loader2 } from 'lucide-react'
import { CENTRO_ICA } from '@/lib/ica-geo'

export type PuntoPropiedad = {
  slug: string
  titulo: string
  precio: number
  distrito: string
  foto: string
  estado: string
  aproximada: boolean
  coord: [number, number]
}

type Capa = 'propiedades' | 'universidades' | 'comercio' | 'carreteras'
const CAPAS: { id: Capa; t: string; color: string; I: typeof Home }[] = [
  { id: 'propiedades', t: 'Propiedades', color: '#1D3A9E', I: Home },
  { id: 'universidades', t: 'Universidades e institutos', color: '#1F9D61', I: GraduationCap },
  { id: 'comercio', t: 'Comercio', color: '#C2410C', I: ShoppingBag },
  { id: 'carreteras', t: 'Carreteras', color: '#0E1A3D', I: Route },
]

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

type Capas = { fuente: string; fecha: string; universidades: GeoJSON.FeatureCollection; comercio: GeoJSON.FeatureCollection; carreteras: GeoJSON.FeatureCollection }

const soles = (n: number) => `S/ ${Number(n).toLocaleString('es-PE')}`
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export function MapaIca({ propiedades }: { propiedades: PuntoPropiedad[] }) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<MLMap | null>(null)
  const [visibles, setVisibles] = useState<Record<Capa, boolean>>({ propiedades: true, universidades: true, comercio: true, carreteras: true })
  const [conteo, setConteo] = useState<Record<Capa, number | null>>({ propiedades: propiedades.length, universidades: null, comercio: null, carreteras: null })
  const [fuente, setFuente] = useState('')
  const [cargando, setCargando] = useState(true)
  const [panel, setPanel] = useState(true)
  const [base, setBase] = useState<'cargando' | 'listo' | 'fallo'>('cargando')
  const [intento, setIntento] = useState(0)
  const [sinCalles, setSinCalles] = useState(false)

  // Capas de OpenStreetMap: se piden aparte del mapa base, para que un fallo no bloquee al otro
  const capas = useRef<Promise<Capas | null> | null>(null)
  useEffect(() => {
    capas.current = fetch('/api/mapa/capas')
      .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d as Capas })
      .then((d) => {
        setConteo((x) => ({ ...x, universidades: d.universidades.features.length, comercio: d.comercio.features.length, carreteras: d.carreteras.features.length }))
        setFuente(`${d.fuente} · actualizado ${d.fecha}`)
        return d
      })
      .catch(() => { setFuente('No se pudieron cargar universidades, comercio y carreteras. Vuelve a intentar en un momento.'); return null })
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    let vivo = true
    let reloj: ReturnType<typeof setTimeout> | undefined
    ;(async () => {
      const mod = await import('maplibre-gl')
      const maplibregl = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod
      if (!vivo || !caja.current) return
      maplibregl.setWorkerUrl(new URL(WORKER, location.origin).href)
      const m = new maplibregl.Map({ container: caja.current, style: ESTILO, center: CENTRO_ICA, zoom: 11.2, attributionControl: { compact: true } })
      mapa.current = m
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')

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
        const vacio = { type: 'FeatureCollection' as const, features: [] }
        m.addSource('carreteras', { type: 'geojson', data: vacio })
        m.addLayer({ id: 'carreteras', type: 'line', source: 'carreteras', paint: { 'line-color': '#0E1A3D', 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.5, 14, 5] } })
        for (const c of ['comercio', 'universidades'] as const) {
          const color = CAPAS.find((x) => x.id === c)!.color
          m.addSource(c, { type: 'geojson', data: vacio })
          m.addLayer({ id: c, type: 'circle', source: c, paint: { 'circle-color': color, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 3.5, 14, 8], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } })
        }
        m.addSource('propiedades', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: propiedades.map((p) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p.coord }, properties: { ...p, coord: undefined } })),
          },
        })
        m.addLayer({ id: 'propiedades', type: 'circle', source: 'propiedades', paint: { 'circle-color': ['match', ['get', 'estado'], 'vendida', '#9AA3B5', '#1D3A9E'], 'circle-radius': 11, 'circle-stroke-color': '#FFC861', 'circle-stroke-width': 3 } })

        // Ventanas al tocar un punto
        const popup = new maplibregl.Popup({ closeButton: true, maxWidth: '260px', offset: 12 })
        m.on('click', 'propiedades', (e) => {
          const p = e.features?.[0]?.properties as Record<string, string> | undefined
          if (!p) return
          popup.setLngLat(e.lngLat).setHTML(
            `<a href="/propiedades/${esc(p.slug)}" style="display:block;color:#0E1A3D;text-decoration:none;font-family:inherit">` +
            (p.foto ? `<img src="${esc(p.foto)}" alt="" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:8px">` : '') +
            `<b style="font-size:14px">${esc(p.titulo)}</b><div style="font-size:13px;margin-top:2px">${soles(Number(p.precio))} · ${esc(p.distrito)}</div>` +
            (String(p.aproximada) === 'true' ? `<div style="font-size:11px;color:#5B6478;margin-top:4px">Ubicación aproximada (centro del distrito)</div>` : '') +
            `<div style="font-size:13px;font-weight:700;color:#1D3A9E;margin-top:6px">Ver ficha →</div></a>`
          ).addTo(m)
        })
        for (const c of ['universidades', 'comercio', 'carreteras'] as const) {
          m.on('click', c, (e) => {
            const p = e.features?.[0]?.properties as Record<string, string> | undefined
            if (!p?.nombre) return
            const etiqueta = CAPAS.find((x) => x.id === c)!.t
            popup.setLngLat(e.lngLat).setHTML(`<div style="font-family:inherit;color:#0E1A3D"><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#5B6478">${etiqueta}</div><b style="font-size:14px">${esc(p.nombre)}</b><div style="font-size:11px;color:#5B6478;margin-top:4px">Fuente: OpenStreetMap</div></div>`).addTo(m)
          })
        }
        for (const c of CAPAS) {
          m.on('mouseenter', c.id, () => (m.getCanvas().style.cursor = 'pointer'))
          m.on('mouseleave', c.id, () => (m.getCanvas().style.cursor = ''))
        }

        setBase('listo')
        const d = await capas.current
        if (!vivo) return
        if (d) for (const c of ['universidades', 'comercio', 'carreteras'] as const) (m.getSource(c) as GeoJSONSource).setData(d[c])
      })
    })()
    return () => { vivo = false; clearTimeout(reloj); mapa.current?.remove(); mapa.current = null }
  }, [propiedades, intento])

  // Prende o apaga cada capa. También al terminar de cargar o al reintentar
  useEffect(() => {
    const m = mapa.current
    if (base !== 'listo' || !m) return
    for (const { id } of CAPAS) if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', visibles[id] ? 'visible' : 'none')
  }, [visibles, base])

  const reintentar = () => { setBase('cargando'); setSinCalles(false); setIntento((n) => n + 1) }

  const alternar = (c: Capa) => {
    const v = !visibles[c]
    setVisibles((x) => ({ ...x, [c]: v }))
  }

  return (
    <div className="relative flex-1 min-h-0">
      {/* MapLibre pone position:relative al contenedor: por eso va dentro de una caja absoluta con alto propio */}
      <div className="absolute inset-0 bg-niebla"><div ref={caja} className="w-full h-full" /></div>
      {base === 'cargando' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="flex items-center gap-2 text-sm font-bold text-gray-500"><Loader2 className="w-4 h-4 animate-spin" /> Cargando el mapa…</p>
        </div>
      )}
      {base === 'listo' && sinCalles && (
        <div className="absolute left-1/2 -translate-x-1/2 top-3 md:top-auto md:bottom-3 max-w-[calc(100%-1.5rem)] bg-white rounded-xl border border-gray-200 shadow-xl px-4 py-2 flex items-center gap-3 text-sm">
          <span className="text-noche">No cargó el mapa de calles. Los puntos siguen visibles.</span>
          <button type="button" onClick={reintentar} className="font-bold text-marca shrink-0">Reintentar</button>
        </div>
      )}
      {base === 'fallo' && (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-sm text-center bg-white rounded-2xl border border-gray-200 shadow-xl p-6">
            <p className="font-bold text-noche">El mapa no cargó</p>
            <p className="text-sm text-gray-600 mt-1">El servicio del mapa no respondió. Revisa tu conexión y vuelve a intentar, o mira las propiedades en lista.</p>
            <div className="mt-4 flex gap-2 justify-center">
              <button type="button" onClick={reintentar} className="h-10 px-4 rounded-lg bg-marca text-white text-sm font-bold">Reintentar</button>
              <Link href="/propiedades" className="h-10 px-4 rounded-lg border-[1.5px] border-marca text-marca text-sm font-bold inline-flex items-center">Ver en lista</Link>
            </div>
          </div>
        </div>
      )}
      {panel ? (
        <div className="absolute left-3 right-3 bottom-3 md:right-auto md:bottom-auto md:top-3 md:w-80 bg-white rounded-2xl shadow-xl border border-gray-200 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-marca">Mapa de Ica</p>
              <h2 className="text-lg font-bold text-noche leading-tight mt-0.5">¿Qué hay cerca?</h2>
            </div>
            <button type="button" onClick={() => setPanel(false)} aria-label="Ocultar capas" className="p-1 text-gray-400"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2 mt-3">
            {CAPAS.map(({ id, t, color, I }) => (
              <button key={id} type="button" onClick={() => alternar(id)}
                className={`flex min-w-0 items-center gap-1.5 min-[360px]:gap-2 rounded-xl border-[1.5px] px-2 min-[360px]:px-3 py-2 text-xs min-[360px]:text-sm font-bold text-left ${visibles[id] ? 'border-gray-300 text-noche' : 'border-gray-100 text-gray-400'}`}>
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: visibles[id] ? color : '#D7DCE8' }} />
                <I className="w-4 h-4 shrink-0" />
                <span className="flex-1 min-w-0 truncate">{t}</span>
                <span className="text-xs text-gray-500">{conteo[id] ?? (cargando ? <Loader2 className="w-3 h-3 animate-spin" /> : '—')}</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-gray-500 mt-3 leading-snug">{fuente || 'Cargando capas de OpenStreetMap…'}</p>
          <p className="text-[11px] text-gray-500 mt-1 leading-snug">Propiedades sin ubicación exacta aparecen en el centro de su distrito.</p>
        </div>
      ) : (
        <button type="button" onClick={() => setPanel(true)} className="absolute left-3 top-3 h-11 px-4 rounded-xl bg-white shadow-xl border border-gray-200 font-bold text-noche flex items-center gap-2">
          <Layers className="w-4 h-4" /> Capas
        </button>
      )}
    </div>
  )
}
