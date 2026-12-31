'use client'

import { useEffect } from 'react'

// Cuando algo falla (por ejemplo, la base de datos no responde): mensaje claro y botón para reintentar
export default function ErrorPagina({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { console.error(error) }, [error])
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-niebla px-4 text-center">
      <img src="/marca/mipropiedad-horizontal-color.svg" alt="MiPropiedad.pe" className="h-7 w-auto mb-8" />
      <h1 className="text-2xl font-bold text-noche">No pudimos cargar esta página</h1>
      <p className="text-gray-600 mt-2 mb-6">Es un problema nuestro y suele durar poco. Vuelve a intentarlo en un momento.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="h-11 px-5 rounded-xl bg-marca text-white font-bold text-sm">Reintentar</button>
        {/* Carga completa a propósito: después de un error se empieza de cero */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="h-11 px-5 inline-flex items-center rounded-xl border-[1.5px] border-marca text-marca font-bold text-sm">Ir al inicio</a>
      </div>
    </div>
  )
}
