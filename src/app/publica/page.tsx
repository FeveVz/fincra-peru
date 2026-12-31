import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/properties-server'
import { INDEXAR } from '@/lib/indexar'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { VentanaPaso } from '@/components/home/ventana-paso'
import { FormPublica } from './form-publica'

export const metadata: Metadata = {
  title: 'Publica tu propiedad en Ica: venta o alquiler | MiPropiedad.pe',
  description: 'Publica tu terreno, casa, departamento o local en Ica con ficha técnica y fotos. Publicar es gratis: pagas comisión solo si te llevamos al comprador.',
  alternates: { canonical: `${SITE_URL}/publica` },
  robots: { index: INDEXAR, follow: true },
}

// Cada paso enciende solo su ventana (bl, br, tl, tr), como en el manual de marca
const PASOS = [
  { v: 'bl' as const, t: 'Nos dejas tus datos', d: 'Qué es, dónde está y cómo están los papeles.' },
  { v: 'br' as const, t: 'Te llamamos y visitamos', d: 'Medimos, tomamos fotos y revisamos los papeles contigo.' },
  { v: 'tl' as const, t: 'Armamos la ficha', d: 'Precio por m², estado legal y qué hay cerca, sin adornos.' },
  { v: 'tr' as const, t: 'Llegan los interesados', d: 'Cada interesado llega a un asesor que lo atiende y te informa.' },
]

export default function PublicaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader />
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-10 md:py-16 grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-start">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-marca">Para dueños y corredores</p>
            <h1 className="mt-2 text-[32px] md:text-[44px] leading-tight font-bold tracking-tight text-noche">Publica tu propiedad en Ica</h1>
            <p className="mt-3 text-base md:text-[18px] text-gray-600 max-w-lg">Venta o alquiler de terrenos, casas, departamentos y locales en todo el departamento de Ica.</p>
            <div className="mt-6 max-w-lg rounded-2xl border-[1.5px] border-gray-200 bg-white p-5">
              <p className="text-lg font-bold text-noche">Publicar es gratis</p>
              <p className="mt-1 text-gray-600 text-[15px]">Si vendes, pagas 3 % + IGV del precio final solo cuando el comprador llegó por MiPropiedad.pe o por uno de nuestros corredores aliados. Si vendes por tu cuenta, no pagas nada.</p>
              <p className="mt-2 text-gray-600 text-[15px]">¿La alquilas, eres corredor o inmobiliaria? Te decimos las condiciones en la llamada, antes de publicar.</p>
            </div>
            <ol className="mt-8 space-y-5">
              {PASOS.map((p, i) => (
                <li key={p.v} className="flex gap-4">
                  <VentanaPaso luz={p.v} className="w-11 h-11 shrink-0" />
                  <div>
                    <p className="font-bold text-noche">{i + 1}. {p.t}</p>
                    <p className="text-gray-600 text-[15px]">{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <FormPublica />
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
