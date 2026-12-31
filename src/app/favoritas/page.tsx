import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { CompareBar } from '@/components/site/compare-bar'
import { listActiveProperties } from '@/lib/properties-server'
import { ListaFavoritas } from './lista-favoritas'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Mis favoritas | MiPropiedad.pe',
  robots: { index: false, follow: false },
}

export default async function FavoritasPage() {
  const publicadas = await listActiveProperties()
  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 md:px-8 py-10">
        <h1 className="text-[28px] md:text-[36px] font-bold tracking-tight text-noche">Mis favoritas</h1>
        <p className="text-gray-600 mt-1">Se guardan en este navegador. No necesitas cuenta.</p>
        <ListaFavoritas publicadas={publicadas} />
      </main>
      <SiteFooter />
      <CompareBar />
    </div>
  )
}
