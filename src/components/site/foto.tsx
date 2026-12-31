'use client'

import { useState } from 'react'
import Image from 'next/image'

// Las fotos propias (las del sitio y las que se suben desde el panel) se entregan en el tamaño
// de cada pantalla y en formato liviano. Las de otras webs se muestran tal cual.
const propia = (src: string) => {
  if (src.startsWith('/')) return true
  try { return new URL(src).hostname.endsWith('.supabase.co') } catch { return false }
}

interface Props {
  src: string
  alt: string
  // Ancho que ocupa en pantalla, ej.: «(min-width: 768px) 33vw, 100vw»
  sizes: string
  className?: string
  prioridad?: boolean
}

// Llena a su contenedor, que debe tener «relative» y un alto
export function Foto({ src, alt, sizes, className = 'object-cover', prioridad = false }: Props) {
  // Si la versión liviana falla, se muestra la foto original
  const [fallo, setFallo] = useState('')
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={prioridad}
      unoptimized={!propia(src) || fallo === src}
      onError={() => setFallo(src)}
      className={className}
    />
  )
}
