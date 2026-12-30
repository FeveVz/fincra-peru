'use client'

import { useState } from 'react'
import { Loader2, MapPin, Check, ArrowLeft, ArrowRight } from 'lucide-react'
import { PhotoUploader } from './photo-uploader'
import { CENTRO_DISTRITO } from '@/lib/ica-geo'
import { coordsDeTexto } from '@/lib/coords-mapa'
import { MasDatos, EXTRA_VACIO, cuantosExtra, videoEmbed, type Extra } from './mas-datos'

// Carga fácil: 4 pasos cortos, pensados para el celular y para alguien sin conocimiento técnico.
// «Más datos» (opcional) en el paso 3: servicios, características, medidas, papeles y video.

const PROVINCIA: Record<string, string> = {
  Paracas: 'Pisco', Pisco: 'Pisco', 'San Andrés': 'Pisco', 'Túpac Amaru Inca': 'Pisco',
  'Chincha Alta': 'Chincha', Sunampe: 'Chincha', Nasca: 'Nasca', Palpa: 'Palpa',
}
const DISTRITOS = Object.keys(CENTRO_DISTRITO).sort((a, b) => a.localeCompare(b, 'es'))
const TIPOS = [
  { v: 'terreno', t: 'Terreno', e: '🟫' },
  { v: 'casa', t: 'Casa', e: '🏠' },
  { v: 'departamento', t: 'Departamento', e: '🏢' },
  { v: 'local_comercial', t: 'Local', e: '🏪' },
]
const PAPELES = [
  { v: 'Saneado', t: 'Saneado', d: 'Inscrito en SUNARP a nombre del vendedor' },
  { v: 'En Trámite', t: 'En trámite', d: 'Los papeles se están sacando' },
  { v: 'Posesión', t: 'Solo posesión', d: 'Sin título inscrito' },
]
const PASOS = ['Fotos', 'Qué es y dónde', 'Medidas y precio', 'Revisar']

const caja = 'w-full h-12 rounded-xl border-[1.5px] border-gray-200 px-3.5 text-base text-noche focus:border-marca outline-none bg-white'
const tit = 'block text-sm font-bold text-noche mb-1.5'

function nombreTipo(v: string) {
  return TIPOS.find((t) => t.v === v)?.t ?? 'Propiedad'
}

interface Props {
  onSubmit: (data: Record<string, unknown>) => Promise<true | string>
  onCancel: () => void
  onCompleto: () => void
}

export function CargaFacil({ onSubmit, onCancel, onCompleto }: Props) {
  const [paso, setPaso] = useState(0)
  const [fotos, setFotos] = useState<string[]>([])
  const [operacion, setOperacion] = useState<'venta' | 'alquiler'>('venta')
  const [tipo, setTipo] = useState('')
  const [distrito, setDistrito] = useState('')
  const [direccion, setDireccion] = useState('')
  const [gps, setGps] = useState<[number, number] | null>(null)
  const [buscandoGps, setBuscandoGps] = useState(false)
  const [linkMapa, setLinkMapa] = useState('')
  const [leyendoLink, setLeyendoLink] = useState(false)
  const [errorLink, setErrorLink] = useState('')
  const [area, setArea] = useState('')
  const [precio, setPrecio] = useState('')
  const [dorm, setDorm] = useState('')
  const [banos, setBanos] = useState('')
  const [papeles, setPapeles] = useState('')
  const [extra, setExtra] = useState<Extra>(EXTRA_VACIO)
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const conCuartos = tipo === 'casa' || tipo === 'departamento'
  const tituloAuto = `${nombreTipo(tipo)}${operacion === 'alquiler' ? ' en alquiler' : ''}${area ? ` de ${area} m²` : ''}${distrito ? ` en ${distrito}` : ''}`

  const faltaEn = (p: number): string => {
    if (p === 0 && fotos.length === 0) return 'Sube al menos 1 foto'
    if (p === 1 && !tipo) return 'Elige qué es'
    if (p === 1 && !distrito) return 'Elige el distrito'
    if (p === 2 && !(Number(area) > 0)) return 'Escribe el área en m²'
    if (p === 2 && !(Number(precio) > 0)) return 'Escribe el precio'
    if (p === 2 && !papeles) return 'Elige cómo están los papeles'
    return ''
  }

  const siguiente = () => {
    const f = faltaEn(paso)
    if (f) return setError(f)
    setError('')
    setPaso(paso + 1)
    window.scrollTo({ top: 0 })
  }

  const usarGps = () => {
    if (!navigator.geolocation) return setError('Este celular no permite leer la ubicación')
    setBuscandoGps(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => { setGps([pos.coords.longitude, pos.coords.latitude]); setBuscandoGps(false); setError('') },
      () => { setBuscandoGps(false); setError('No se pudo leer la ubicación. Revisa que el permiso esté activo.') },
      { enableHighAccuracy: true, timeout: 15000 }
    )
  }

  const usarLink = async () => {
    if (!linkMapa.trim()) return
    setLeyendoLink(true)
    setErrorLink('')
    const local = coordsDeTexto(linkMapa)
    try {
      const c = local ?? await (async () => {
        const res = await fetch('/api/admin/ubicacion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ link: linkMapa }) })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'No se pudo leer el link')
        return data as { lat: number; lng: number }
      })()
      setGps([c.lng, c.lat])
    } catch (e) {
      setErrorLink(e instanceof Error ? e.message : 'No se pudo leer el link')
    }
    setLeyendoLink(false)
  }

  const publicar = async (activa: boolean) => {
    setGuardando(true)
    setError('')
    const title = (titulo || tituloAuto).trim()
    const ok = await onSubmit({
      title,
      slug: `${title}-${Date.now().toString(36).slice(-4)}`
        .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      description: descripcion,
      operationType: operacion,
      propertyType: tipo,
      department: 'Ica',
      province: PROVINCIA[distrito] ?? 'Ica',
      district: distrito,
      address: direccion || null,
      latitude: gps ? gps[1] : null,
      longitude: gps ? gps[0] : null,
      areaTotal: area,
      price: precio,
      trustScore: papeles === 'Saneado' ? '70' : papeles === 'En Trámite' ? '45' : '25',
      statusLegal: papeles,
      dormitorios: conCuartos ? dorm || null : null,
      banos: conCuartos ? banos || null : null,
      imageUrl: fotos[0] || null,
      imageGallery: JSON.stringify(fotos),
      urbanServices: JSON.stringify(Object.fromEntries(
        (['agua', 'luz', 'desague', 'internet'] as const).filter((k) => extra[k]).map((k) => [k, extra[k]])
      )),
      features: JSON.stringify(extra.features),
      areaBuilt: tipo !== 'terreno' ? extra.areaBuilt || null : null,
      areaFront: tipo !== 'departamento' ? extra.areaFront || null : null,
      fondo: tipo !== 'departamento' ? extra.fondo || null : null,
      zonificacion: tipo !== 'departamento' ? extra.zonificacion.trim() || null : null,
      estacionamiento: tipo !== 'terreno' ? extra.estacionamiento || null : null,
      pisos: tipo !== 'terreno' ? extra.pisos || null : null,
      anoConstruccion: tipo !== 'terreno' ? extra.anoConstruccion || null : null,
      materialConstruccion: tipo !== 'terreno' ? extra.materialConstruccion || null : null,
      impuestoPredial: extra.impuestoPredial || null,
      cargasLegales: extra.cargasLegales.trim() || null,
      certificadoBusqueda: extra.certificadoBusqueda.trim() || null,
      droneVideoUrl: videoEmbed(extra.droneVideoUrl),
      featured: false,
      active: activa,
      estado: 'disponible',
    })
    setGuardando(false)
    if (ok !== true) setError(ok)
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-noche">Nueva propiedad</h2>
        <button type="button" onClick={onCancel} className="text-sm font-semibold text-gray-500">Cancelar</button>
      </div>

      {/* Avance */}
      <div className="flex gap-1.5 mb-2">
        {PASOS.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= paso ? 'bg-marca' : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className="text-sm text-gray-500 mb-6">Paso {paso + 1} de 4 · <b className="text-noche">{PASOS[paso]}</b></p>

      {paso === 0 && (
        <div>
          <p className="text-base text-noche mb-4">Toma o elige las fotos. La primera será la portada; las puedes ordenar.</p>
          <PhotoUploader fotos={fotos} onChange={setFotos} />
        </div>
      )}

      {paso === 1 && (
        <div className="space-y-6">
          <div>
            <span className={tit}>¿Se vende o se alquila?</span>
            <div className="grid grid-cols-2 gap-2.5">
              {(['venta', 'alquiler'] as const).map((o) => (
                <button key={o} type="button" onClick={() => setOperacion(o)}
                  className={`h-12 rounded-xl border-2 text-base font-bold ${operacion === o ? 'border-marca bg-marca/5 text-marca' : 'border-gray-200 text-noche'}`}>
                  {o === 'venta' ? 'Se vende' : 'Se alquila'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className={tit}>¿Qué es?</span>
            <div className="grid grid-cols-2 gap-2.5">
              {TIPOS.map((t) => (
                <button key={t.v} type="button" onClick={() => setTipo(t.v)}
                  className={`h-20 rounded-xl border-2 text-base font-bold flex flex-col items-center justify-center gap-1 ${tipo === t.v ? 'border-marca bg-marca/5 text-marca' : 'border-gray-200 text-noche'}`}>
                  <span className="text-2xl" aria-hidden="true">{t.e}</span>{t.t}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className={tit}>Distrito</span>
            <select value={distrito} onChange={(e) => setDistrito(e.target.value)} className={caja}>
              <option value="">Elige el distrito</option>
              {DISTRITOS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <label className="block">
            <span className={tit}>Dirección o referencia <span className="font-normal text-gray-500">(opcional)</span></span>
            <input value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Ej.: Calle Los Olivos, a 2 cuadras del colegio" className={caja} />
          </label>
          <div>
            <span className={tit}>Ubicación en el mapa <span className="font-normal text-gray-500">(opcional)</span></span>
            {gps ? (
              <div className="rounded-xl border-2 border-verificado p-3 flex items-center gap-3">
                <Check className="w-5 h-5 text-verificado shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-verificado text-sm">Ubicación guardada</p>
                  <a href={`https://www.google.com/maps?q=${gps[1]},${gps[0]}`} target="_blank" rel="noreferrer" className="text-xs text-marca underline">Ver el punto en Google Maps</a>
                </div>
                <button type="button" onClick={() => { setGps(null); setLinkMapa('') }} className="text-xs text-gray-500 underline shrink-0">Cambiar</button>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <span className="block text-xs text-gray-600 mb-1">Pega el link de Google Maps de la propiedad</span>
                  <div className="flex gap-2">
                    <input value={linkMapa} onChange={(e) => { setLinkMapa(e.target.value); setErrorLink('') }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); usarLink() } }} placeholder="Pega aquí el link" inputMode="url" className={`${caja} flex-1 min-w-0`} />
                    <button type="button" onClick={usarLink} disabled={!linkMapa.trim() || leyendoLink} className="h-12 px-4 rounded-xl bg-marca text-white font-bold text-sm disabled:opacity-40 shrink-0 flex items-center gap-1.5">
                      {leyendoLink ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Usar link
                    </button>
                  </div>
                  {errorLink && <p className="text-xs text-red-600 mt-1.5">{errorLink}</p>}
                  <p className="text-xs text-gray-500 mt-1.5">En Google Maps toca la propiedad, luego Compartir y Copiar enlace. También sirve el link que te mandan por WhatsApp.</p>
                </div>
                <button type="button" onClick={usarGps} className="w-full min-h-12 py-2.5 px-3 rounded-xl border-2 border-marca text-marca font-bold text-sm sm:text-base flex items-center justify-center gap-2 text-center">
                  {buscandoGps ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4 shrink-0" />}
                  Estoy en la propiedad: usar mi ubicación
                </button>
                <p className="text-xs text-gray-500">Si no pones ninguno, se ubica en el centro del distrito.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {paso === 2 && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={tit}>Área (m²)</span>
              <input inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value.replace(/[^\d.]/g, ''))} placeholder="200" className={caja} />
            </label>
            <label className="block">
              <span className={tit}>{operacion === 'alquiler' ? 'Alquiler al mes (S/)' : 'Precio (S/)'}</span>
              <input inputMode="numeric" value={precio} onChange={(e) => setPrecio(e.target.value.replace(/\D/g, ''))} placeholder="85000" className={caja} />
            </label>
          </div>
          {operacion === 'venta' && Number(area) > 0 && Number(precio) > 0 && (
            <p className="text-sm text-gray-600 -mt-3">Sale a <b className="text-noche">S/ {Math.round(Number(precio) / Number(area)).toLocaleString('es-PE')} por m²</b></p>
          )}
          {conCuartos && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={tit}>Dormitorios</span>
                <input inputMode="numeric" value={dorm} onChange={(e) => setDorm(e.target.value.replace(/\D/g, ''))} className={caja} />
              </label>
              <label className="block">
                <span className={tit}>Baños</span>
                <input inputMode="numeric" value={banos} onChange={(e) => setBanos(e.target.value.replace(/\D/g, ''))} className={caja} />
              </label>
            </div>
          )}
          <div>
            <span className={tit}>¿Cómo están los papeles?</span>
            <div className="space-y-2">
              {PAPELES.map((p) => (
                <button key={p.v} type="button" onClick={() => setPapeles(p.v)}
                  className={`w-full text-left rounded-xl border-2 px-4 py-3 ${papeles === p.v ? 'border-marca bg-marca/5' : 'border-gray-200'}`}>
                  <b className={papeles === p.v ? 'text-marca' : 'text-noche'}>{p.t}</b>
                  <span className="block text-sm text-gray-500">{p.d}</span>
                </button>
              ))}
            </div>
          </div>
          <MasDatos tipo={tipo} extra={extra} onChange={setExtra} />
        </div>
      )}

      {paso === 3 && (
        <div className="space-y-5">
          <div className="flex gap-3 items-center rounded-xl border-[1.5px] border-gray-200 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {fotos[0] && <img src={fotos[0]} alt="" className="w-20 h-20 rounded-lg object-cover" />}
            <div className="text-sm">
              <b className="text-noche text-base">S/ {Number(precio).toLocaleString('es-PE')}{operacion === 'alquiler' ? ' al mes' : ''}</b>
              <p className="text-gray-600">{nombreTipo(tipo)} · {area} m² · {distrito}</p>
              <p className="text-gray-500">{fotos.length} foto{fotos.length === 1 ? '' : 's'} · {papeles}{cuantosExtra(extra) > 0 ? ` · ${cuantosExtra(extra)} datos más` : ''}</p>
            </div>
          </div>
          <label className="block">
            <span className={tit}>Título del anuncio</span>
            <input value={titulo || tituloAuto} onChange={(e) => setTitulo(e.target.value)} className={caja} />
          </label>
          <label className="block">
            <span className={tit}>Descripción <span className="font-normal text-gray-500">(opcional)</span></span>
            <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={4}
              placeholder="Lo que la hace buena: cerca de qué está, si tiene agua y luz, si es esquina…"
              className="w-full rounded-xl border-[1.5px] border-gray-200 p-3.5 text-base text-noche focus:border-marca outline-none" />
          </label>
          <p className="text-xs text-gray-500">Lo que falte se puede completar después en «Editar».</p>
        </div>
      )}

      {error && <p className="mt-5 text-sm font-semibold text-alerta">{error}</p>}

      <div className="mt-8 flex gap-3">
        {paso > 0 && (
          <button type="button" onClick={() => { setError(''); setPaso(paso - 1) }} className="h-12 px-5 rounded-xl border-[1.5px] border-gray-200 font-bold text-noche flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Atrás
          </button>
        )}
        {paso < 3 ? (
          <button type="button" onClick={siguiente} className="flex-1 h-12 rounded-xl bg-marca text-white font-bold flex items-center justify-center gap-1.5">
            Siguiente <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex-1 flex flex-col gap-2">
            <button type="button" disabled={guardando} onClick={() => publicar(true)} className="h-12 rounded-xl bg-marca text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60">
              {guardando && <Loader2 className="w-4 h-4 animate-spin" />} Publicar en la web
            </button>
            <button type="button" disabled={guardando} onClick={() => publicar(false)} className="h-11 rounded-xl border-[1.5px] border-gray-200 font-bold text-noche disabled:opacity-60">
              Guardar sin publicar
            </button>
          </div>
        )}
      </div>

      {paso === 0 && (
        <button type="button" onClick={onCompleto} className="mt-6 text-sm font-semibold text-marca underline">
          Prefiero el formulario completo
        </button>
      )}
    </div>
  )
}
