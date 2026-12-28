'use client'

import { useState } from 'react'
import { LeadDialog } from '@/components/lead/lead-dialog'

// Botón que abre el formulario: todo contacto entra a CierraLead
export function ContactoBoton({ texto, mensaje, className }: { texto: string; mensaje: string; className?: string }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} className={className}>
        {texto}
      </button>
      <LeadDialog abierto={abierto} onCambio={setAbierto} mensaje={mensaje} />
    </>
  )
}
