'use client'

import { useState } from 'react'
import { ChevronDown, Plus, X } from 'lucide-react'

// «Más datos (opcional)» de la carga fácil: lo que no es obligatorio pero vende.
// Todo se guarda en columnas que la ficha pública ya muestra.

export interface Extra {
  areaBuilt: string
  areaFront: string
  fondo: string
  zonificacion: string
  estacionamiento: string
  pisos: string
  anoConstruccion: string
  materialConstruccion: string
  agua: string
  luz: string
  desague: string
  internet: string
  features: string[]
  impuestoPredial: string
  cargasLegales: string
  certificadoBusqueda: string
  droneVideoUrl: string
}

export const EXTRA_VACIO: Extra = {
  areaBuilt: '', areaFront: '', fondo: '', zonificacion: '', estacionamiento: '', pisos: '', anoConstruccion: '', materialConstruccion: '',
  agua: '', luz: '', desague: '', internet: '', features: [],
  impuestoPredial: '', cargasLegales: '', certificadoBusqueda: '', droneVideoUrl: '',
}

const SUGERENCIAS: Record<string, string[]> = {
  terreno: ['Esquina', 'Frente a avenida', 'Cercado', 'Terreno plano', 'Zona de expansión', 'Cerca al centro', 'Acceso asfaltado'],
  casa: ['Cochera', 'Jardín', 'Patio', 'Azotea libre', 'Lista para habitar', 'Cerca a colegios', 'Esquina'],
  departamento: ['Ascensor', 'Balcón', 'Terraza', 'Áreas comunes', 'Vigilancia', 'Cochera', 'Primer piso'],
  local_comercial: ['Frente a avenida', 'Alto tránsito', 'Baño propio', 'Licencia de funcionamiento', 'Mezzanine', 'Esquina'],
}

const SERVICIOS: { k: 'agua' | 'luz' | 'desague' | 'internet'; t: string; op: [string, string][] }[] = [
  { k: 'agua', t: 'Agua', op: [['Conexión existente', 'Tiene'], ['Factible', 'Factible'], ['No disponible', 'No tiene']] },
  { k: 'luz', t: 'Luz', op: [['Conexión existente', 'Tiene'], ['Factible', 'Factible'], ['No disponible', 'No tiene']] },
  { k: 'desague', t: 'Desagüe', op: [['Conexión existente', 'Tiene'], ['Factible', 'Factible'], ['No disponible', 'No tiene']] },
  { k: 'internet', t: 'Internet', op: [['Disponible', 'Tiene'], ['No disponible', 'No tiene']] },
]

// Zonificación urbana más usada en los planes de desarrollo urbano de Ica
const ZONIFICACIONES = [
  'RDB · Residencial de densidad baja', 'RDM · Residencial de densidad media', 'RDA · Residencial de densidad alta',
  'CV · Comercio vecinal', 'CZ · Comercio zonal', 'I1 · Industria elemental', 'I2 · Industria liviana',
  'ZRE · Zona de reglamentación especial', 'Agrícola', 'Otros usos',
]

const MATERIALES = [['concreto', 'Concreto'], ['ladrillo', 'Ladrillo'], ['adobe', 'Adobe'], ['mixto', 'Mixto']]

const caja = 'w-full h-12 rounded-xl border-[1.5px] border-gray-200 px-3.5 text-base text-noche focus:border-marca outline-none bg-white'
const tit = 'block text-sm font-bold text-noche mb-1.5'
const sub = 'text-xs font-bold uppercase tracking-wide text-gray-500'

// Link de YouTube (normal, corto o shorts) al formato que se puede mostrar en la ficha
export function videoEmbed(link: string): string | null {
  const t = link.trim()
  if (!t) return null
  const m = t.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/)
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}

export function cuantosExtra(e: Extra) {
  return Object.entries(e).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : String(v).trim() !== '')).length
}

export function MasDatos({ tipo, extra, onChange }: { tipo: string; extra: Extra; onChange: (e: Extra) => void }) {
  const [abierto, setAbierto] = useState(cuantosExtra(extra) > 0)
  const [nueva, setNueva] = useState('')
  const set = <K extends keyof Extra>(k: K, v: Extra[K]) => onChange({ ...extra, [k]: v })
  const num = (v: string) => v.replace(/[^\d.]/g, '')
  const construida = tipo !== 'terreno'
  const conFrente = tipo !== 'departamento'
  const sugeridas = SUGERENCIAS[tipo] ?? SUGERENCIAS.terreno
  const otras = extra.features.filter((f) => !sugeridas.includes(f))
  const alternar = (f: string) => set('features', extra.features.includes(f) ? extra.features.filter((x) => x !== f) : [...extra.features, f])
  const agregar = () => {
    const f = nueva.trim()
    if (f && !extra.features.includes(f)) set('features', [...extra.features, f])
    setNueva('')
  }
  const videoMal = extra.droneVideoUrl.trim() !== '' && !videoEmbed(extra.droneVideoUrl)
  const n = cuantosExtra(extra)

  return (
    <div className="rounded-xl border-[1.5px] border-gray-200">
      <button type="button" onClick={() => setAbierto(!abierto)} className="w-full flex items-center justify-between px-4 py-3.5 text-left">
        <span>
          <b className="text-noche">Más datos</b> <span className="text-gray-500 text-sm">(opcional)</span>
          <span className="block text-xs text-gray-500">{n > 0 ? `${n} dato${n > 1 ? 's' : ''} agregado${n > 1 ? 's' : ''}` : 'Servicios, características, medidas y papeles'}</span>
        </span>
        <ChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div className="px-4 pb-5 space-y-6 border-t border-gray-100 pt-4">
          <section className="space-y-3">
            <p className={sub}>Servicios</p>
            {SERVICIOS.map((s) => (
              <div key={s.k} className="flex items-center gap-3">
                <span className="w-20 text-sm font-semibold text-noche shrink-0">{s.t}</span>
                <div className="flex gap-1.5 flex-1">
                  {s.op.map(([v, t]) => (
                    <button key={v} type="button" onClick={() => set(s.k, extra[s.k] === v ? '' : v)}
                      className={`flex-1 h-10 rounded-lg border-[1.5px] text-sm font-semibold ${extra[s.k] === v ? 'border-marca bg-marca/5 text-marca' : 'border-gray-200 text-gray-600'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <p className={sub}>Características</p>
            <div className="flex flex-wrap gap-2">
              {[...sugeridas, ...otras].map((f) => {
                const on = extra.features.includes(f)
                return (
                  <button key={f} type="button" onClick={() => alternar(f)}
                    className={`h-9 px-3 rounded-full border-[1.5px] text-sm font-semibold flex items-center gap-1 ${on ? 'border-marca bg-marca text-white' : 'border-gray-200 text-gray-700'}`}>
                    {on && !sugeridas.includes(f) ? <X className="w-3.5 h-3.5" /> : null}{f}
                  </button>
                )
              })}
            </div>
            <div className="flex gap-2">
              <input value={nueva} onChange={(e) => setNueva(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregar() } }}
                placeholder="Otra característica" className={`${caja} flex-1 min-w-0`} />
              <button type="button" onClick={agregar} disabled={!nueva.trim()} aria-label="Agregar característica"
                className="h-12 w-12 rounded-xl border-[1.5px] border-marca text-marca flex items-center justify-center disabled:opacity-40 shrink-0">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </section>

          <section className="space-y-3">
            <p className={sub}>Medidas</p>
            <div className="grid grid-cols-2 gap-3">
              {construida && (
                <label className="block">
                  <span className={tit}>Construido (m²)</span>
                  <input inputMode="decimal" value={extra.areaBuilt} onChange={(e) => set('areaBuilt', num(e.target.value))} className={caja} />
                </label>
              )}
              {conFrente && (
                <label className="block">
                  <span className={tit}>Frente (m)</span>
                  <input inputMode="decimal" value={extra.areaFront} onChange={(e) => set('areaFront', num(e.target.value))} className={caja} />
                </label>
              )}
              {conFrente && (
                <label className="block">
                  <span className={tit}>Fondo (m)</span>
                  <input inputMode="decimal" value={extra.fondo} onChange={(e) => set('fondo', num(e.target.value))} className={caja} />
                </label>
              )}
              {construida && (
                <>
                  <label className="block">
                    <span className={tit}>Cocheras</span>
                    <input inputMode="numeric" value={extra.estacionamiento} onChange={(e) => set('estacionamiento', e.target.value.replace(/\D/g, ''))} className={caja} />
                  </label>
                  <label className="block">
                    <span className={tit}>{tipo === 'departamento' ? 'Piso' : 'Pisos'}</span>
                    <input inputMode="numeric" value={extra.pisos} onChange={(e) => set('pisos', e.target.value.replace(/\D/g, ''))} className={caja} />
                  </label>
                  <label className="block">
                    <span className={tit}>Año construido</span>
                    <input inputMode="numeric" maxLength={4} value={extra.anoConstruccion} onChange={(e) => set('anoConstruccion', e.target.value.replace(/\D/g, ''))} placeholder="2018" className={caja} />
                  </label>
                  <label className="block">
                    <span className={tit}>Material</span>
                    <select value={extra.materialConstruccion} onChange={(e) => set('materialConstruccion', e.target.value)} className={caja}>
                      <option value="">Elegir</option>
                      {MATERIALES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                    </select>
                  </label>
                </>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <p className={sub}>Papeles</p>
            {tipo !== 'departamento' && (
              <label className="block">
                <span className={tit}>Zonificación</span>
                <input list="zonificaciones" value={extra.zonificacion} onChange={(e) => set('zonificacion', e.target.value)} placeholder="Elige o escribe, ej.: RDM" className={caja} />
                <datalist id="zonificaciones">{ZONIFICACIONES.map((z) => <option key={z} value={z} />)}</datalist>
                <span className="block text-xs text-gray-500 mt-1">Figura en el certificado de parámetros de la municipalidad.</span>
              </label>
            )}
            <label className="block">
              <span className={tit}>Impuesto predial al año (S/)</span>
              <input inputMode="numeric" value={extra.impuestoPredial} onChange={(e) => set('impuestoPredial', e.target.value.replace(/\D/g, ''))} placeholder="1200" className={caja} />
            </label>
            <label className="block">
              <span className={tit}>Cargas o gravámenes</span>
              <input value={extra.cargasLegales} onChange={(e) => set('cargasLegales', e.target.value)} placeholder="Ej.: Sin cargas ni gravámenes" className={caja} />
            </label>
            <label className="block">
              <span className={tit}>Certificado de búsqueda catastral</span>
              <input value={extra.certificadoBusqueda} onChange={(e) => set('certificadoBusqueda', e.target.value)} placeholder="Ej.: Negativo, sin superposición" className={caja} />
            </label>
          </section>

          <section className="space-y-2">
            <p className={sub}>Video</p>
            <label className="block">
              <span className={tit}>Link de YouTube (drone o recorrido)</span>
              <input value={extra.droneVideoUrl} onChange={(e) => set('droneVideoUrl', e.target.value)} placeholder="Pega aquí el link" inputMode="url" className={caja} />
            </label>
            {videoMal && <p className="text-xs text-alerta">Ese link no es de YouTube. Copia el link del video desde Compartir.</p>}
          </section>
        </div>
      )}
    </div>
  )
}
