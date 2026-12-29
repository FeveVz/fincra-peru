'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

// Formulario de contacto: todo botón de contacto abre esto y el lead entra a CierraLead (/api/leads).

function leerUtm(): Record<string, string> {
  const p = new URLSearchParams(window.location.search)
  const utm: Record<string, string> = {}
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid']) {
    const v = p.get(k)
    if (v) utm[k] = v
  }
  return utm
}

type Props = {
  abierto: boolean
  onCambio: (abierto: boolean) => void
  proyecto?: string
  mensaje?: string
  // Para usar el mismo formulario como «alerta de búsqueda» u otros pedidos
  titulo?: string
  descripcion?: string
  textoBoton?: string
  gracias?: string
  extra?: Record<string, string>
}

export function LeadDialog({
  abierto, onCambio, proyecto = '', mensaje = '',
  titulo = 'Solicitar asesoría técnica',
  descripcion = 'Déjanos tu nombre y celular y un asesor te llama.',
  textoBoton = 'Quiero que me llamen',
  gracias = 'Un asesor te llama en breve.',
  extra,
}: Props) {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [trampa, setTrampa] = useState('')
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado'>('listo')
  const [error, setError] = useState('')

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
        body: JSON.stringify({ nombre, telefono, proyecto, mensaje, extra, empresa: trampa, pagina: window.location.href, utm: leerUtm() }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) {
        setEstado('listo')
        return setError(data.error || 'No pudimos enviar tus datos. Inténtalo de nuevo en un momento.')
      }
      setEstado('enviado')
    } catch {
      setEstado('listo')
      setError('No pudimos enviar tus datos. Inténtalo de nuevo en un momento.')
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={onCambio}>
      <DialogContent className="sm:max-w-md">
        {estado === 'enviado' ? (
          <div className="text-center py-4">
            <DialogTitle className="sr-only">Datos recibidos</DialogTitle>
            <CheckCircle2 className="w-10 h-10 text-verificado mx-auto mb-2" />
            <p className="font-semibold text-gray-900">Listo, {nombre.trim().split(' ')[0]}.</p>
            <p className="text-sm text-gray-500 mt-1">{gracias}</p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{titulo}</DialogTitle>
              <DialogDescription>
                {descripcion}
                {proyecto ? ` Propiedad: ${proyecto}.` : ''}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={enviar} className="space-y-3" noValidate>
              <Input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Tu nombre" autoComplete="name" className="h-12" aria-label="Tu nombre" />
              <Input value={telefono} onChange={e => setTelefono(e.target.value)} placeholder="Tu celular (9 dígitos)" inputMode="tel" autoComplete="tel" className="h-12" aria-label="Tu celular" />
              {/* Trampa para bots: oculta para las personas */}
              <input type="text" tabIndex={-1} autoComplete="off" value={trampa} onChange={e => setTrampa(e.target.value)} className="hidden" aria-hidden="true" name="empresa" />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" disabled={estado === 'enviando'} className="w-full h-12 text-base font-semibold bg-marca hover:bg-marca-hover">
                {estado === 'enviando' ? <Loader2 className="w-4 h-4 animate-spin" /> : textoBoton}
              </Button>
              <p className="text-[11px] text-gray-500 text-center">Sin compromiso. Solo usamos tus datos para darte la información que pides.</p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
