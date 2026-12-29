'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { MENU } from './menu'

export function MenuMovil() {
  const [abierto, setAbierto] = useState(false)
  return (
    <div className="md:hidden">
      <button type="button" onClick={() => setAbierto(!abierto)} aria-label="Menú" className="p-2 -mr-2 text-noche">
        {abierto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
      {abierto && (
        <nav className="absolute left-0 right-0 top-full bg-white border-b border-gray-200 shadow-lg">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} onClick={() => setAbierto(false)} className="block px-5 py-3.5 font-bold text-noche border-t border-gray-100">
              {m.texto}
            </Link>
          ))}
          <div className="px-5 py-4 border-t border-gray-100">
            <Link href="/publica" onClick={() => setAbierto(false)} className="flex h-11 items-center justify-center rounded-lg border-[1.5px] border-marca text-marca font-bold">
              Publica tu propiedad
            </Link>
          </div>
        </nav>
      )}
    </div>
  )
}
