import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'

export const metadata: Metadata = { title: 'Página no encontrada | MiPropiedad.pe' }

export default function NoEncontrada() {
  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-noche">Esta página no existe</h1>
        <p className="text-gray-600 mt-2 mb-6">Puede que el link esté mal escrito o que la hayamos movido.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/propiedades" className="h-11 px-5 inline-flex items-center rounded-xl bg-marca text-white font-bold text-sm">Ver propiedades</Link>
          <Link href="/ica" className="h-11 px-5 inline-flex items-center rounded-xl border-[1.5px] border-marca text-marca font-bold text-sm">Buscar por distrito</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
