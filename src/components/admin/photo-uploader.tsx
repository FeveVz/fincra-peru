'use client'

import { useEffect, useRef, useState } from 'react'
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

// Lado menor por debajo de esto se ve borroso en la ficha
const MINIMO_ANCHO = 1200

type Aviso = 'vertical' | 'chica' | null

function revisar(w: number, h: number): Aviso[] {
  return [h > w ? 'vertical' : null, Math.max(w, h) < MINIMO_ANCHO ? 'chica' : null]
}

const TEXTO_AVISO: Record<'vertical' | 'chica', string> = {
  vertical: 'Foto vertical: en la web solo se verá la franja del centro. Al tocarla se ve entera. Mejor tómala horizontal.',
  chica: 'Foto pequeña: se verá borrosa. Usa la original, no una de WhatsApp.',
}

function Miniatura({ url, n }: { url: string; n: number }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  return (
    <>
      <img
        src={url}
        alt={`Foto ${n}`}
        className="w-full aspect-[16/10] object-cover bg-gray-100"
        onLoad={(e) => setAvisos(revisar(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight))}
      />
      {avisos.filter(Boolean).map((a) => (
        <p key={a!} className="bg-amber-50 text-amber-900 text-[11px] leading-snug px-2 py-1.5 border-t border-amber-200">
          {TEXTO_AVISO[a!]}
        </p>
      ))}
    </>
  )
}

interface Props {
  fotos: string[]
  onChange: (fotos: string[]) => void
  // Avisa al formulario para que no se guarde a mitad de la subida
  onSubiendo?: (subiendo: boolean) => void
}

export function PhotoUploader({ fotos, onChange, onSubiendo }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [subiendo, setSubiendo] = useState(0)
  const [error, setError] = useState('')

  // Siempre la lista más reciente: mientras suben, la persona puede ordenar o quitar
  const actuales = useRef(fotos)
  useEffect(() => { actuales.current = fotos }, [fotos])
  const cambiar = (nuevas: string[]) => { actuales.current = nuevas; onChange(nuevas) }

  const subir = async (files: FileList | null) => {
    if (!files?.length) return
    setError('')
    const lista = Array.from(files)
    setSubiendo(lista.length)
    onSubiendo?.(true)
    let fallidas = 0
    let motivo = ''
    for (const file of lista) {
      try {
        const blob = await comprimir(file)
        const fd = new FormData()
        fd.append('file', new File([blob], 'foto.jpg', { type: 'image/jpeg' }))
        const res = await fetch('/api/admin/fotos', { method: 'POST', body: fd })
        const data = await res.json().catch(() => ({}))
        if (res.status === 401) throw new Error('Tu sesión venció. Escribe tu clave y vuelve a subir la foto.')
        if (!res.ok || !data.url) throw new Error(data.error || 'No se pudo subir')
        cambiar([...actuales.current, data.url])
      } catch (e) {
        fallidas++
        motivo = e instanceof TypeError ? 'Revisa tu internet e inténtalo otra vez.' : e instanceof DOMException ? 'El archivo no es una foto que se pueda leer (usa JPG, PNG o WEBP).' : e instanceof Error ? e.message : ''
      }
      setSubiendo((n) => n - 1)
    }
    if (fallidas) setError(`${fallidas === 1 ? 'No subió 1 foto' : `No subieron ${fallidas} fotos`}${lista.length > fallidas ? ' (las demás sí)' : ''}. ${motivo}`)
    onSubiendo?.(false)
    if (input.current) input.current.value = ''
  }

  const mover = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= fotos.length) return
    const copia = [...fotos]
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
    cambiar(copia)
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
      {error && <p className="text-sm font-semibold text-alerta" role="alert">{error}</p>}

      {fotos.length > 0 ? (
        <>
        <p className="text-xs text-gray-500">Así se verán en la web: cada foto va en un marco horizontal y lo que sobra se recorta.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {fotos.map((url, i) => (
            <div key={url + i} className="relative rounded-lg overflow-hidden border border-gray-200 bg-white flex flex-col">
              <Miniatura url={url} n={i + 1} />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-luz text-noche text-[10px] font-bold px-2 py-0.5 rounded">
                  PORTADA
                </span>
              )}
              <div className="mt-auto flex items-center justify-between bg-white px-1 py-1 border-t border-gray-100">
                <div className="flex">
                  <button type="button" aria-label="Mover a la izquierda" onClick={() => mover(i, -1)} className="p-2.5 text-gray-500 disabled:opacity-30" disabled={i === 0}>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" aria-label="Mover a la derecha" onClick={() => mover(i, 1)} className="p-2.5 text-gray-500 disabled:opacity-30" disabled={i === fotos.length - 1}>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {i !== 0 && (
                  <button type="button" aria-label="Usar como portada" onClick={() => cambiar([url, ...fotos.filter((_, k) => k !== i)])} className="p-2.5 text-marca">
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button type="button" aria-label="Quitar foto" onClick={() => cambiar(fotos.filter((_, k) => k !== i))} className="p-2.5 text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        </>
      ) : (
        <p className="text-xs text-gray-500">Aún no hay fotos. La primera que subas será la portada.</p>
      )}
    </div>
  )
}
