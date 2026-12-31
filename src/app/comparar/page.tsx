import type { Metadata } from 'next'
import { listActiveProperties } from '@/lib/properties-server'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { Comparador } from './comparador'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Comparar propiedades | MiPropiedad.pe',
  robots: { index: false, follow: false },
}

export default async function CompararPage() {
  const publicadas = await listActiveProperties()
  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-bold text-noche mb-6">Comparar propiedades</h1>
        <Comparador publicadas={publicadas} />
      </main>
      <SiteFooter />
      <FloatingContact />
    </div>
  )
}
