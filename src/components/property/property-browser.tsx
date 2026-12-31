'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Property } from '@/stores/property-store'
import { FILTROS_VACIOS, aplicarFiltros, escribirFiltros, leerFiltros, type Filtros } from '@/lib/filtros'
import { HonestPropertyCard } from '@/components/property/honest-property-card'
import { ClosingCalculator } from '@/components/property/closing-calculator'
import { SmartFilters } from '@/components/property/smart-filters'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { CompareBar } from '@/components/site/compare-bar'
import { BotonAlerta } from '@/components/site/boton-alerta'
import { Calculator, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function PropertyBrowser({ initial }: { initial: Property[] }) {
  const searchParams = useSearchParams()
  const [filtros, setFiltros] = useState(() => leerFiltros(searchParams))
  const [calculadora, setCalculadora] = useState(false)

  // Filtros → URL, sin volver a pedir la página: el filtrado ocurre en el navegador
  const cambiar = (parte: Partial<Filtros>) => {
    const nuevos = { ...filtros, ...parte }
    setFiltros(nuevos)
    const qs = escribirFiltros(nuevos, window.location.search)
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
  }
  const limpiar = () => cambiar({ ...FILTROS_VACIOS, orden: filtros.orden })

  // Si se llega aquí desde otro link (ej. el menú «En alquiler»), se toman los filtros de ese link
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    setFiltros(leerFiltros(new URLSearchParams(window.location.search)))
  }, [initial])

  const lista = useMemo(() => aplicarFiltros(initial, filtros), [initial, filtros])
  const distritos = useMemo(
    () => Array.from(new Set([...initial.map((p) => p.district), ...(filtros.distrito !== 'all' ? [filtros.distrito] : [])])).sort((a, b) => a.localeCompare(b, 'es')),
    [initial, filtros.distrito]
  )

  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader>
        <Button
          variant={calculadora ? 'default' : 'outline'}
          size="sm"
          className="h-9 text-xs gap-1.5"
          aria-label="Calculadora de gastos de cierre"
          aria-pressed={calculadora}
          onClick={() => setCalculadora(!calculadora)}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span className="max-[374px]:hidden">Calculadora</span>
        </Button>
      </SiteHeader>

      <main className="flex-1">
        <section className="bg-noche">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
              Propiedades {filtros.operacion === 'alquiler' ? 'en alquiler' : filtros.operacion === 'venta' ? 'en venta' : 'en venta y alquiler'} en Ica
            </h1>
            <p className="text-sm text-white/70 mt-2 max-w-2xl">
              Terrenos, casas, departamentos y locales con ficha técnica, estado legal y precio por m².
              Filtra por distrito y compara hasta 3.
            </p>
          </div>
        </section>

        {calculadora && (
          <section className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="max-w-xl mx-auto">
                <ClosingCalculator />
              </div>
            </div>
          </section>
        )}

        <section className="max-w-7xl mx-auto px-4 py-6">
          <SmartFilters filtros={filtros} onCambio={cambiar} onLimpiar={limpiar} total={lista.length} distritos={distritos} />

          {/* Alerta con los filtros puestos: entra a CierraLead */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-white border border-gray-200 px-4 py-3">
            <p className="text-sm text-gray-600 flex-1">¿No encuentras lo que buscas? Te avisamos cuando se publique, sin crear cuenta.</p>
            <BotonAlerta
              criterios={{
                operacion: filtros.operacion !== 'all' ? filtros.operacion : undefined,
                tipo: filtros.tipo !== 'all' ? filtros.tipo : undefined,
                distrito: filtros.distrito !== 'all' ? filtros.distrito : undefined,
                precioMax: filtros.precio,
                texto: filtros.q || undefined,
              }}
              texto="Crear alerta con esta búsqueda"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg font-bold text-sm bg-marca text-white hover:bg-marca-hover"
            />
          </div>

          {lista.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {lista.map((p) => <HonestPropertyCard key={p.id} property={p} />)}
            </div>
          ) : (
            <div className="text-center py-16">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-gray-700 mb-1">No se encontraron propiedades</h2>
              <p className="text-sm text-gray-500 mb-4">Cambia los filtros o busca en otro distrito.</p>
              <Button variant="outline" onClick={limpiar}>Limpiar filtros</Button>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
      <CompareBar />
      <FloatingContact />
    </div>
  )
}
