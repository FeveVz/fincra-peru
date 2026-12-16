'use client'

import { useCallback, useEffect, useMemo } from 'react'
import { usePropertyStore, Property } from '@/stores/property-store'
import { PropertyDetail } from '@/components/property/property-detail'
import { SalesCard } from '@/components/property/sales-card'
import { LeadForm } from '@/components/lead/lead-form'
import { LeadDialogProvider, useLeadDialog } from '@/components/lead/lead-dialog'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Building2, CalendarCheck, FileCheck2, MapPinned, MessageCircle, PhoneCall, Tag } from 'lucide-react'
import { BRAND } from '@/lib/brand'
import { evento } from '@/lib/tracking'

export default function HomePage() {
  const { properties, selectedProperty, activeView, setProperties, setSelectedProperty, setActiveView } = usePropertyStore()

  const cargar = useCallback(async () => {
    try {
      const res = await fetch('/api/properties')
      const data = await res.json()
      if (data.properties) setProperties(data.properties)
    } catch (error) {
      console.error('Error al cargar proyectos:', error)
    }
  }, [setProperties])

  useEffect(() => {
    cargar()
  }, [cargar])

  const proyectos = useMemo(() => properties.map(p => p.title), [properties])

  return (
    <LeadDialogProvider proyectos={proyectos}>
      {activeView === 'detail' && selectedProperty ? (
        <PropertyDetail
          property={selectedProperty}
          onBack={() => {
            setSelectedProperty(null)
            setActiveView('grid')
            window.scrollTo({ top: 0 })
          }}
        />
      ) : (
        <Landing
          properties={properties}
          proyectos={proyectos}
          onSelect={p => {
            setSelectedProperty(p)
            evento('ViewContent', { content_name: p.title })
            window.scrollTo({ top: 0 })
          }}
        />
      )}
      <BarraContacto />
    </LeadDialogProvider>
  )
}

function Landing({ properties, proyectos, onSelect }: { properties: Property[]; proyectos: string[]; onSelect: (p: Property) => void }) {
  const abrir = useLeadDialog()
  const irAProyectos = () => document.getElementById('proyectos')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">{BRAND.name}</span>
          </a>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden md:inline-flex" onClick={irAProyectos}>Proyectos</Button>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => abrir({ via: 'visita' })}>
              Agendar visita
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero con formulario arriba del pliegue */}
        <section className="bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-900 text-white">
          <div className="max-w-6xl mx-auto px-4 py-6 md:py-16 grid md:grid-cols-2 gap-5 md:gap-8 items-center">
            <div>
              <p className="text-emerald-300 text-sm font-semibold mb-2 md:mb-3">Lotes y propiedades en {BRAND.city.split(',')[0]}</p>
              <h1 className="text-[28px] md:text-5xl font-bold leading-tight">
                Compra tu propiedad sabiendo exactamente qué compras
              </h1>
              <p className="mt-3 text-sm text-gray-300 md:mt-4 md:text-lg">
                Precio, metraje y situación legal de cada proyecto antes de visitar. Te llamamos y coordinamos tu visita guiada.
              </p>
              <ul className="hidden md:block mt-6 space-y-2 text-base">
                <li className="flex items-center gap-2"><Tag className="w-4 h-4 text-emerald-300" /> Precio claro desde el primer contacto</li>
                <li className="flex items-center gap-2"><FileCheck2 className="w-4 h-4 text-emerald-300" /> Situación legal a la vista en cada ficha</li>
                <li className="flex items-center gap-2"><MapPinned className="w-4 h-4 text-emerald-300" /> Visita guiada sin compromiso</li>
              </ul>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 backdrop-blur">
              <p className="text-lg font-bold">Recibe precios y disponibilidad</p>
              <p className="text-sm text-gray-300 mb-4">Un asesor te llama y resuelve tus dudas.</p>
              <LeadForm proyectos={proyectos} oscuro boton="Quiero información" />
            </div>
          </div>
        </section>

        {/* Proyectos */}
        <section id="proyectos" className="max-w-6xl mx-auto px-4 py-12 scroll-mt-16">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Proyectos disponibles</h2>
          <p className="text-gray-500 mt-1 mb-6">Elige uno y agenda tu visita. El precio que ves es el precio desde.</p>
          {properties.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map(p => (
                <SalesCard key={p.id} property={p} onSelect={onSelect} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="font-semibold text-gray-700">Estamos cargando los proyectos</p>
              <p className="text-sm text-gray-500 mb-4">Déjanos tus datos y te enviamos la lista completa.</p>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => abrir({ via: 'whatsapp' })}>Pedir la lista</Button>
            </div>
          )}
        </section>

        {/* Cómo funciona */}
        <section className="bg-white border-y border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Así de simple</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { icono: PhoneCall, titulo: '1. Déjanos tus datos', texto: 'Nombre y celular. Nada más.' },
                { icono: Tag, titulo: '2. Te llamamos', texto: 'Precio, metraje, situación legal y formas de pago del proyecto que elijas.' },
                { icono: CalendarCheck, titulo: '3. Visitas el terreno', texto: 'Coordinamos día y hora. Lo ves con tus propios ojos antes de decidir.' },
              ].map(({ icono: Icono, titulo, texto }) => (
                <div key={titulo} className="rounded-2xl bg-gray-50 p-5">
                  <Icono className="w-6 h-6 text-emerald-600 mb-3" />
                  <p className="font-semibold text-gray-900">{titulo}</p>
                  <p className="text-sm text-gray-500 mt-1">{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preguntas */}
        <section className="max-w-3xl mx-auto px-4 py-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Preguntas frecuentes</h2>
          <Accordion type="single" collapsible className="bg-white rounded-2xl border border-gray-200 px-4">
            <AccordionItem value="visita">
              <AccordionTrigger>¿Cuánto cuesta la visita?</AccordionTrigger>
              <AccordionContent>Nada. La visita es guiada y sin compromiso de compra.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="legal">
              <AccordionTrigger>¿Cómo sé si el lote tiene sus papeles en regla?</AccordionTrigger>
              <AccordionContent>Cada ficha indica su situación legal (saneado, en trámite u otra). El asesor te explica qué documentos tiene el proyecto antes de que separes.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="separar">
              <AccordionTrigger>¿Qué necesito para separar?</AccordionTrigger>
              <AccordionContent>Depende del proyecto. El asesor te indica el monto de separación y las formas de pago disponibles.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        {/* Cierre */}
        <section className="bg-emerald-800 text-white">
          <div className="max-w-xl mx-auto px-4 py-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold">¿Te llamamos?</h2>
            <p className="text-emerald-100 mt-2 mb-6">Déjanos tus datos y un asesor te da precios y disponibilidad hoy.</p>
            <div className="text-left">
              <LeadForm proyectos={proyectos} oscuro boton="Quiero que me llamen" />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-gray-500 flex flex-col md:flex-row gap-2 justify-between">
          <p>© {new Date().getFullYear()} {BRAND.name} · {BRAND.city}</p>
          <p>Precios y disponibilidad referenciales, sujetos a confirmación del asesor.</p>
        </div>
      </footer>
    </div>
  )
}

// Celular: barra fija abajo. Escritorio: botón flotante de WhatsApp. Los dos piden nombre y celular
// antes de abrir el chat, así el contacto queda registrado en CierraLead
function BarraContacto() {
  const abrir = useLeadDialog()
  return (
    <>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 p-3 grid grid-cols-2 gap-2">
        <Button className="h-12 bg-emerald-600 hover:bg-emerald-700" onClick={() => abrir({ via: 'visita' })}>
          <CalendarCheck className="w-4 h-4" /> Agendar visita
        </Button>
        <Button className="h-12 bg-[#25D366] hover:bg-[#20BD5A]" onClick={() => abrir({ via: 'whatsapp' })}>
          <MessageCircle className="w-4 h-4" /> WhatsApp
        </Button>
      </div>
      <button
        type="button"
        onClick={() => abrir({ via: 'whatsapp' })}
        className="hidden md:flex fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white shadow-lg items-center justify-center"
        aria-label="Escribir por WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </>
  )
}
