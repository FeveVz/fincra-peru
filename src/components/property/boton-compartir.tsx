'use client'

import { useState } from 'react'
import { Share2, Check } from 'lucide-react'

// Compartir: en el celular abre el menú del teléfono; en la computadora copia el enlace
export function BotonCompartir({ titulo }: { titulo: string }) {
  const [copiado, setCopiado] = useState(false)
  async function compartir() {
    const url = window.location.href.split('?')[0]
    try {
      if (navigator.share) return await navigator.share({ title: titulo, url })
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch { /* la persona cerró el menú */ }
  }
  return (
    <button type="button" onClick={compartir}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:border-marca hover:text-marca">
      {copiado ? <Check className="w-4 h-4 text-verificado" /> : <Share2 className="w-4 h-4" />}
      {copiado ? 'Enlace copiado' : 'Compartir'}
    </button>
  )
}
