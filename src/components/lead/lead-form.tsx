'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BRAND } from '@/lib/brand'
import { evento, leerUtm } from '@/lib/tracking'

export type LeadFormProps = {
  proyectos: string[]
  proyecto?: string
  // 'whatsapp': después de enviar abre WhatsApp con el mensaje listo
  despues?: 'whatsapp' | 'gracias'
  boton?: string
  oscuro?: boolean
}

export function LeadForm({ proyectos, proyecto = '', despues = 'gracias', boton = 'Quiero que me llamen', oscuro = false }: LeadFormProps) {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [elegido, setElegido] = useState(proyecto)
  const [trampa, setTrampa] = useState('')
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado'>('listo')
  const [error, setError] = useState('')

  const linkWhatsapp = () =>
    `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(
      `Hola, soy ${nombre.trim()}. Quiero información${elegido ? ` de ${elegido}` : ''}.`,
    )}`

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const digitos = telefono.replace(/\D/g, '')
    if (nombre.trim().length < 2) return setError('Escribe tu nombre')
    if (!/^9\d{8}$/.test(digitos.replace(/^51/, ''))) return setError('Escribe tu celular de 9 dígitos')
    setEstado('enviando')
    try {
      const r = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, telefono, proyecto: elegido, empresa: trampa, pagina: window.location.href, utm: leerUtm() }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) {
        setEstado('listo')
        return setError(data.error || 'No pudimos enviar tus datos. Escríbenos por WhatsApp.')
      }
      evento('Lead', { content_name: elegido || 'General' })
      setEstado('enviado')
      if (despues === 'whatsapp') window.open(linkWhatsapp(), '_blank', 'noopener')
    } catch {
      setEstado('listo')
      setError('No pudimos enviar tus datos. Escríbenos por WhatsApp.')
    }
  }

  const texto = oscuro ? 'text-white' : 'text-gray-900'
  const suave = oscuro ? 'text-gray-300' : 'text-gray-500'

  if (estado === 'enviado') {
    return (
      <div className="text-center py-4">
        <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
        <p className={`font-semibold ${texto}`}>Listo, {nombre.trim().split(' ')[0]}.</p>
        <p className={`text-sm ${suave} mt-1`}>Un asesor te llama en breve. Si prefieres, escríbenos ya:</p>
        <a
          href={linkWhatsapp()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => evento('Contact')}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-sm px-4 h-11"
        >
          <MessageCircle className="w-4 h-4" /> Escribir ahora por WhatsApp
        </a>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} className="space-y-3" noValidate>
      <Input
        value={nombre}
        onChange={e => setNombre(e.target.value)}
        placeholder="Tu nombre"
        autoComplete="name"
        className="h-12 bg-white text-gray-900"
        aria-label="Tu nombre"
      />
      <Input
        value={telefono}
        onChange={e => setTelefono(e.target.value)}
        placeholder="Tu celular (9 dígitos)"
        inputMode="tel"
        autoComplete="tel"
        className="h-12 bg-white text-gray-900"
        aria-label="Tu celular"
      />
      {proyectos.length > 0 && (
        <select
          value={elegido}
          onChange={e => setElegido(e.target.value)}
          className="w-full h-12 rounded-md border border-input bg-white px-3 text-sm text-gray-900"
          aria-label="Proyecto de interés"
        >
          <option value="">¿Qué proyecto te interesa? (opcional)</option>
          {proyectos.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      )}
      {/* Trampa para bots: oculta para las personas */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={trampa}
        onChange={e => setTrampa(e.target.value)}
        className="hidden"
        aria-hidden="true"
        name="empresa"
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" disabled={estado === 'enviando'} className="w-full h-12 text-base font-semibold bg-emerald-600 hover:bg-emerald-700">
        {estado === 'enviando' ? <Loader2 className="w-4 h-4 animate-spin" /> : boton}
      </Button>
      <p className={`text-[11px] ${suave} text-center`}>Sin compromiso. Solo usamos tus datos para darte la información que pides.</p>
    </form>
  )
}
