'use client'

import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { LeadDialog } from '@/components/lead/lead-dialog'

// Botón flotante: abre el formulario y el contacto entra a CierraLead
export function FloatingContact({ mensaje = 'Asesoría inmobiliaria técnica (botón flotante)' }: { mensaje?: string }) {
  const [contacto, setContacto] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setContacto(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-marca hover:bg-marca-hover text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center group"
        aria-label="Solicitar asesoría técnica"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute right-full mr-3 bg-noche text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Asesoría técnica
        </span>
      </button>
      <LeadDialog abierto={contacto} onCambio={setContacto} mensaje={mensaje} />
    </>
  )
}
