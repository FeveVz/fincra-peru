'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { coordsDeTexto } from '@/lib/coords-mapa'

// Campo para pegar el link de Google Maps y sacar las coordenadas (formulario completo)
export function LinkMaps({ onCoords }: { onCoords: (lat: number, lng: number) => void }) {
  const [link, setLink] = useState('')
  const [cargando, setCargando] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)

  const usar = async () => {
    if (!link.trim()) return
    setCargando(true)
    setMsg(null)
    try {
      const c = coordsDeTexto(link) ?? await (async () => {
        const res = await fetch('/api/admin/ubicacion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ link }) })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'No se pudo leer el link')
        return data as { lat: number; lng: number }
      })()
      onCoords(c.lat, c.lng)
      setMsg({ ok: true, texto: 'Coordenadas tomadas del link.' })
    } catch (e) {
      setMsg({ ok: false, texto: e instanceof Error ? e.message : 'No se pudo leer el link' })
    }
    setCargando(false)
  }

  return (
    <div className="mt-1 mb-3">
      <div className="flex gap-2">
        <input
          value={link}
          onChange={(e) => { setLink(e.target.value); setMsg(null) }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); usar() } }}
          placeholder="Pega el link de Google Maps"
          inputMode="url"
          className="flex-1 min-w-0 h-9 rounded-md border border-gray-200 px-3 text-sm outline-none focus:border-marca"
        />
        <button type="button" onClick={usar} disabled={!link.trim() || cargando} className="h-9 px-3 rounded-md bg-marca text-white text-sm font-semibold disabled:opacity-40 flex items-center gap-1.5">
          {cargando && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Usar link
        </button>
      </div>
      {msg && <p className={`text-xs mt-1 ${msg.ok ? 'text-verificado' : 'text-red-600'}`}>{msg.texto}</p>}
    </div>
  )
}
