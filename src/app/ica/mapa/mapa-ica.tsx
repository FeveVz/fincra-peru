'use client'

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

// Mapa base libre (OpenFreeMap, datos de OpenStreetMap). Más adelante: mapa propio en nuestro servidor.
const ESTILO = 'https://tiles.openfreemap.org/styles/positron'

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

  useEffect(() => {
    let vivo = true
    ;(async () => {
      const mod = await import('maplibre-gl')
      const maplibregl = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod
      if (!vivo || !caja.current) return
      const m = new maplibregl.Map({ container: caja.current, style: ESTILO, center: CENTRO_ICA, zoom: 11.2, attributionControl: { compact: true } })
      mapa.current = m
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
      m.on('load', async () => {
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

        try {
          const r = await fetch('/api/mapa/capas')
          const d = await r.json()
          if (!r.ok) throw new Error(d.error)
          for (const c of ['universidades', 'comercio', 'carreteras'] as const) {
            ;(m.getSource(c) as GeoJSONSource).setData(d[c])
          }
          setConteo((x) => ({ ...x, universidades: d.universidades.features.length, comercio: d.comercio.features.length, carreteras: d.carreteras.features.length }))
          setFuente(`${d.fuente} · actualizado ${d.fecha}`)
        } catch {
          setFuente('No se pudieron cargar las capas. Vuelve a intentar en un momento.')
        }
        setCargando(false)
      })
    })()
    return () => { vivo = false; mapa.current?.remove() }
  }, [propiedades])

  const alternar = (c: Capa) => {
    const v = !visibles[c]
    setVisibles((x) => ({ ...x, [c]: v }))
    mapa.current?.setLayoutProperty(c, 'visibility', v ? 'visible' : 'none')
  }

  return (
    <div className="relative flex-1">
      <div ref={caja} className="absolute inset-0" />
      {panel ? (
        <div className="absolute left-3 right-3 bottom-3 md:right-auto md:bottom-auto md:top-3 md:w-80 bg-white rounded-2xl shadow-xl border border-gray-200 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-marca">Mapa de Ica · prototipo</p>
              <h2 className="text-lg font-bold text-noche leading-tight mt-0.5">¿Qué hay cerca?</h2>
            </div>
            <button type="button" onClick={() => setPanel(false)} aria-label="Ocultar capas" className="p-1 text-gray-400"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2 mt-3">
            {CAPAS.map(({ id, t, color, I }) => (
              <button key={id} type="button" onClick={() => alternar(id)}
                className={`flex items-center gap-2 rounded-xl border-[1.5px] px-3 py-2 text-sm font-bold text-left ${visibles[id] ? 'border-gray-300 text-noche' : 'border-gray-100 text-gray-400'}`}>
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: visibles[id] ? color : '#D7DCE8' }} />
                <I className="w-4 h-4 shrink-0" />
                <span className="flex-1">{t}</span>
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
