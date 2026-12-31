'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { guardarOrigen } from '@/lib/lead-cliente'
import { contarPagina } from '@/lib/navegacion'

// No se ve: recuerda de qué anuncio vino la persona y cuántas páginas vio
export function Visita() {
  const ruta = usePathname()
  useEffect(() => { guardarOrigen(); contarPagina() }, [ruta])
  return null
}
