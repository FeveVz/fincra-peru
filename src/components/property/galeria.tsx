'use client'

import { useState } from 'react'
import { Building2, ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Foto } from '@/components/site/foto'

const flecha = 'absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-noche shadow flex items-center justify-center hover:bg-white'

// Todas las fotos de la ficha: una grande, las demás en miniatura, y la foto completa al tocarla
export function Galeria({ fotos, titulo }: { fotos: string[]; titulo: string }) {
  const [i, setI] = useState(0)
  const [grande, setGrande] = useState(false)
  const total = fotos.length
  if (!total) {
    return (
      <div className="aspect-[16/10] rounded-xl flex items-center justify-center bg-gray-200">
        <Building2 className="w-16 h-16 text-gray-400" />
      </div>
    )
  }
  const mover = (d: 1 | -1) => setI((i + d + total) % total)
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') mover(1)
    if (e.key === 'ArrowLeft') mover(-1)
  }
  const flechas = total > 1 && (
    <>
      <button type="button" aria-label="Foto anterior" onClick={() => mover(-1)} className={`${flecha} left-3`}><ChevronLeft className="w-5 h-5" /></button>
      <button type="button" aria-label="Foto siguiente" onClick={() => mover(1)} className={`${flecha} right-3`}><ChevronRight className="w-5 h-5" /></button>
    </>
  )
  return (
    <div className="space-y-2" onKeyDown={teclas}>
      <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-gray-100">
        <button type="button" onClick={() => setGrande(true)} aria-label="Ver la foto completa" className="absolute inset-0">
          <Foto src={fotos[i]} alt={`${titulo}, foto ${i + 1} de ${total}`} sizes="(min-width: 1024px) 66vw, 100vw" prioridad={i === 0} />
        </button>
        {flechas}
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-noche/80 text-white text-xs font-bold px-2.5 py-1.5 pointer-events-none">
          <Expand className="w-3.5 h-3.5" /> {i + 1} de {total}
        </span>
      </div>
      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {fotos.map((f, n) => (
            <button key={f} type="button" onClick={() => setI(n)} aria-label={`Ver foto ${n + 1}`} aria-current={n === i}
              className={`relative w-24 aspect-[16/10] shrink-0 rounded-lg overflow-hidden bg-gray-100 border-2 ${n === i ? 'border-marca' : 'border-transparent opacity-80 hover:opacity-100'}`}>
              <Foto src={f} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}
      <Dialog open={grande} onOpenChange={setGrande}>
        <DialogContent onKeyDown={teclas} className="max-w-none sm:max-w-none w-screen h-dvh rounded-none border-0 p-0 bg-noche text-white [&>button:last-child]:text-white [&>button:last-child]:opacity-100 [&>button:last-child_svg]:size-7">
          <DialogTitle className="sr-only">{titulo}</DialogTitle>
          <DialogDescription className="sr-only">Foto {i + 1} de {total}</DialogDescription>
          <div className="relative w-full h-full">
            <Foto src={fotos[i]} alt={`${titulo}, foto ${i + 1} de ${total}`} sizes="100vw" className="object-contain" />
            {flechas}
            <span className="absolute left-1/2 -translate-x-1/2 bottom-5 rounded-lg bg-noche/80 text-white text-sm font-bold px-3 py-1.5">{i + 1} de {total}</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
