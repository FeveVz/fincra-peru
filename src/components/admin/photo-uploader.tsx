'use client'

import { useRef, useState } from 'react'
import { Camera, Loader2, Star, Trash2, ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Reduce la foto en el celular antes de subirla (lado mayor 1920 px, JPG 82 %)
async function comprimir(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const escala = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((ok, mal) =>
    canvas.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo leer la foto'))), 'image/jpeg', 0.82)
  )
}

interface Props {
  fotos: string[]
  onChange: (fotos: string[]) => void
}

export function PhotoUploader({ fotos, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [subiendo, setSubiendo] = useState(0)
  const [error, setError] = useState('')

  const subir = async (files: FileList | null) => {
    if (!files?.length) return
    setError('')
    let actuales = [...fotos]
    const lista = Array.from(files)
    setSubiendo(lista.length)
    for (const file of lista) {
      try {
        const blob = await comprimir(file)
        const fd = new FormData()
        fd.append('file', new File([blob], 'foto.jpg', { type: 'image/jpeg' }))
        const res = await fetch('/api/admin/fotos', { method: 'POST', body: fd })
        const data = await res.json()
        if (res.status === 401) throw new Error('Tu sesión venció. Escribe tu clave y vuelve a subir la foto.')
        if (!res.ok || !data.url) throw new Error(data.error || 'No se pudo subir')
        actuales = [...actuales, data.url]
        onChange(actuales)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo subir una foto')
      }
      setSubiendo((n) => n - 1)
    }
    if (input.current) input.current.value = ''
  }

  const mover = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= fotos.length) return
    const copia = [...fotos]
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
    onChange(copia)
  }

  return (
    <div className="space-y-3">
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => subir(e.target.files)}
      />
      <Button
        type="button"
        onClick={() => input.current?.click()}
        disabled={subiendo > 0}
        className="w-full h-12 bg-marca hover:bg-marca-hover text-white"
      >
        {subiendo > 0 ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Subiendo {subiendo} foto{subiendo > 1 ? 's' : ''}…</>
        ) : (
          <><Camera className="w-4 h-4 mr-2" /> Subir fotos desde el celular o la PC</>
        )}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}

      {fotos.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {fotos.map((url, i) => (
            <div key={url + i} className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Foto ${i + 1}`} className="w-full aspect-[4/3] object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-luz text-noche text-[10px] font-bold px-2 py-0.5 rounded">
                  PORTADA
                </span>
              )}
              <div className="flex items-center justify-between bg-white px-1 py-1">
                <div className="flex">
                  <button type="button" aria-label="Mover a la izquierda" onClick={() => mover(i, -1)} className="p-1.5 text-gray-500 disabled:opacity-30" disabled={i === 0}>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" aria-label="Mover a la derecha" onClick={() => mover(i, 1)} className="p-1.5 text-gray-500 disabled:opacity-30" disabled={i === fotos.length - 1}>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {i !== 0 && (
                  <button type="button" aria-label="Usar como portada" onClick={() => onChange([url, ...fotos.filter((_, k) => k !== i)])} className="p-1.5 text-marca">
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button type="button" aria-label="Quitar foto" onClick={() => onChange(fotos.filter((_, k) => k !== i))} className="p-1.5 text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">Aún no hay fotos. La primera que subas será la portada.</p>
      )}
    </div>
  )
}
