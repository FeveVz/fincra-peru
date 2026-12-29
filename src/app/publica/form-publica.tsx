'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { DISTRITOS_ICA } from '@/lib/zonas'

const TIPOS = [
  { v: 'terreno', t: 'Terreno' },
  { v: 'casa', t: 'Casa' },
  { v: 'departamento', t: 'Departamento' },
  { v: 'local_comercial', t: 'Local' },
]
const PAPELES = ['Inscrito en SUNARP', 'En trámite', 'Solo posesión', 'No sé']

const caja = 'w-full h-12 rounded-xl border-[1.5px] border-gray-200 px-3.5 text-base text-noche focus:border-marca outline-none bg-white'
const tit = 'block text-sm font-bold text-noche mb-1.5'
const opcion = (activa: boolean) => `h-11 rounded-xl border-2 text-sm font-bold ${activa ? 'border-marca bg-marca/5 text-marca' : 'border-gray-200 text-noche'}`

// Dueño o corredor que quiere publicar: el pedido entra a CierraLead con todos los datos
export function FormPublica() {
  const [operacion, setOperacion] = useState('venta')
  const [tipo, setTipo] = useState('')
  const [distrito, setDistrito] = useState('')
  const [area, setArea] = useState('')
  const [precio, setPrecio] = useState('')
  const [papeles, setPapeles] = useState('')
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [trampa, setTrampa] = useState('')
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado'>('listo')
  const [error, setError] = useState('')

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!tipo) return setError('Elige qué es')
    if (!distrito) return setError('Elige el distrito')
    if (nombre.trim().length < 2) return setError('Escribe tu nombre')
    if (!/^9\d{8}$/.test(telefono.replace(/\D/g, '').replace(/^51/, ''))) return setError('Escribe tu celular de 9 dígitos')
    const tipoTxt = TIPOS.find((t) => t.v === tipo)?.t ?? tipo
    const extra: Record<string, string> = {
      'Tipo de pedido': 'Quiere publicar su propiedad',
      'Operación': operacion,
      'Tipo': tipo,
      'Distrito': distrito,
    }
    if (area) extra['Área (m²)'] = area
    if (precio) extra[operacion === 'alquiler' ? 'Alquiler al mes (S/)' : 'Precio (S/)'] = precio
    if (papeles) extra['Papeles'] = papeles
    setEstado('enviando')
    try {
      const r = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre, telefono, empresa: trampa, extra,
          mensaje: `Quiere publicar: ${tipoTxt} en ${operacion} en ${distrito}`,
          pagina: window.location.href,
        }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) { setEstado('listo'); return setError(data.error || 'No pudimos enviar tus datos. Inténtalo de nuevo.') }
      setEstado('enviado')
    } catch {
      setEstado('listo')
      setError('No pudimos enviar tus datos. Inténtalo de nuevo.')
    }
  }

  if (estado === 'enviado') {
    return (
      <div className="rounded-2xl border-[1.5px] border-verificado bg-white p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-verificado mx-auto" />
        <p className="mt-3 text-lg font-bold text-noche">Listo, {nombre.trim().split(' ')[0]}.</p>
        <p className="text-gray-600 mt-1">Te llamamos para coordinar la visita, las fotos y los papeles.</p>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="rounded-2xl border-[1.5px] border-gray-200 bg-white p-5 md:p-7 space-y-5">
      <div>
        <span className={tit}>¿La vendes o la alquilas?</span>
        <div className="grid grid-cols-2 gap-2.5">
          {['venta', 'alquiler'].map((o) => (
            <button key={o} type="button" onClick={() => setOperacion(o)} className={opcion(operacion === o)}>{o === 'venta' ? 'La vendo' : 'La alquilo'}</button>
          ))}
        </div>
      </div>
      <div>
        <span className={tit}>¿Qué es?</span>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {TIPOS.map((t) => (
            <button key={t.v} type="button" onClick={() => setTipo(t.v)} className={opcion(tipo === t.v)}>{t.t}</button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className={tit}>Distrito</span>
        <select value={distrito} onChange={(e) => setDistrito(e.target.value)} className={caja}>
          <option value="">Elige el distrito</option>
          {DISTRITOS_ICA.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={tit}>Área (m²) <span className="font-normal text-gray-500">opcional</span></span>
          <input inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value.replace(/[^\d.]/g, ''))} className={caja} />
        </label>
        <label className="block">
          <span className={tit}>{operacion === 'alquiler' ? 'Alquiler al mes (S/)' : 'Precio (S/)'} <span className="font-normal text-gray-500">opcional</span></span>
          <input inputMode="numeric" value={precio} onChange={(e) => setPrecio(e.target.value.replace(/\D/g, ''))} className={caja} />
        </label>
      </div>
      <div>
        <span className={tit}>¿Cómo están los papeles?</span>
        <div className="grid grid-cols-2 gap-2.5">
          {PAPELES.map((p) => (
            <button key={p} type="button" onClick={() => setPapeles(p)} className={opcion(papeles === p)}>{p}</button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <label className="block">
          <span className={tit}>Tu nombre</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" className={caja} />
        </label>
        <label className="block">
          <span className={tit}>Tu celular</span>
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="9 dígitos" className={caja} />
        </label>
      </div>
      <input type="text" tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} className="hidden" aria-hidden="true" name="empresa" />
      {error && <p className="text-sm font-semibold text-alerta">{error}</p>}
      <button type="submit" disabled={estado === 'enviando'} className="w-full h-12 rounded-xl bg-marca text-white font-bold text-base flex items-center justify-center hover:bg-marca-hover">
        {estado === 'enviando' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Quiero publicar mi propiedad'}
      </button>
      <p className="text-[11px] text-gray-500 text-center">Solo usamos tus datos para coordinar la publicación.</p>
    </form>
  )
}
