'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { usePropertyStore, Property, applyFilters, defaultFilters } from '@/stores/property-store'
import { HonestPropertyCard } from '@/components/property/honest-property-card'
import { ClosingCalculator } from '@/components/property/closing-calculator'
import { SmartFilters } from '@/components/property/smart-filters'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { HomeHero } from '@/components/site/home-hero'
import { CompareBar } from '@/components/site/compare-bar'
import { BotonAlerta } from '@/components/site/boton-alerta'
import { Calculator, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Filtros que viajan en la URL de /propiedades (se pueden compartir)
const URL_KEYS: Record<string, keyof typeof defaultFilters> = {
  q: 'search',
  distrito: 'district',
  tipo: 'propertyType',
  operacion: 'operation',
  legal: 'statusLegal',
  orden: 'sortBy',
  precio: 'maxPrice',
}

interface Props {
  initial: Property[]
  variant: 'home' | 'resultados'
}

export function PropertyBrowser({ initial, variant }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const syncUrl = variant === 'resultados'
  const [ready, setReady] = useState(false)
  const first = useRef(true)
  const {
    filteredProperties,
    compareList,
    filters,
    activeView,
    setProperties,
    setActiveView,
    setFilter,
    setFilters,
    resetFilters,
    toggleCompare,
  } = usePropertyStore()

  // Carga: datos del servidor + filtros de la URL
  useEffect(() => {
    setProperties(initial)
    const fromUrl: Partial<typeof defaultFilters> = { ...defaultFilters }
    if (syncUrl) {
      for (const [param, key] of Object.entries(URL_KEYS)) {
        const v = searchParams.get(param)
        if (v) (fromUrl as Record<string, unknown>)[key] = key === 'maxPrice' ? Number(v) || null : v
      }
    }
    setFilters(fromUrl)
    if (activeView === 'detail') setActiveView('grid')
    setReady(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial])

  // Filtros → URL (sin recargar)
  useEffect(() => {
    if (!syncUrl || !ready) return
    if (first.current) { first.current = false; return }
    const params = new URLSearchParams()
    for (const [param, key] of Object.entries(URL_KEYS)) {
      const v = filters[key]
      if (v && v !== defaultFilters[key]) params.set(param, String(v))
    }
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [filters, syncUrl, ready, pathname, router])

  const list = ready ? filteredProperties : applyFilters(initial, defaultFilters)
  const districts = useMemo(
    () => Array.from(new Set(initial.map((p) => p.district))).sort((a, b) => a.localeCompare(b, 'es')),
    [initial]
  )

  const handleCompare = (property: Property) => toggleCompare(property)

  const abrirFicha = (property: Property) => router.push(`/propiedades/${property.slug}`)

  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader>
        <Button
          variant={activeView === 'calculator' ? 'default' : 'outline'}
          size="sm"
          className="h-8 text-xs gap-1.5"
          onClick={() => setActiveView(activeView === 'calculator' ? 'grid' : 'calculator')}
        >
          <Calculator className="w-3.5 h-3.5" />
          Calculadora
        </Button>
      </SiteHeader>

      <main className="flex-1">
        {variant === 'home' ? (
          <HomeHero list={list} />
        ) : (
          <section className="bg-noche">
            <div className="max-w-7xl mx-auto px-4 py-8">
              <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
                Propiedades {filters.operation === 'alquiler' ? 'en alquiler' : filters.operation === 'venta' ? 'en venta' : 'en venta y alquiler'} en Ica
              </h1>
              <p className="text-sm text-white/70 mt-2 max-w-2xl">
                Terrenos, casas, departamentos y locales con ficha técnica, estado legal y precio por m².
                Filtra por distrito y compara hasta 3.
              </p>
            </div>
          </section>
        )}

        {activeView === 'calculator' && (
          <section className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="max-w-xl mx-auto">
                <ClosingCalculator />
              </div>
            </div>
          </section>
        )}

        <section className="max-w-7xl mx-auto px-4 py-6">
          <SmartFilters
            filters={filters}
            onFilterChange={setFilter}
            onReset={resetFilters}
            totalResults={list.length}
            districts={districts}
          />

          {/* Alerta con los filtros puestos: entra a CierraLead */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-white border border-gray-200 px-4 py-3">
            <p className="text-sm text-gray-600 flex-1">¿No encuentras lo que buscas? Te avisamos cuando se publique, sin crear cuenta.</p>
            <BotonAlerta
              criterios={{
                operacion: filters.operation !== 'all' ? filters.operation : undefined,
                tipo: filters.propertyType !== 'all' ? filters.propertyType : undefined,
                distrito: filters.district !== 'all' ? filters.district : undefined,
                precioMax: filters.maxPrice,
                texto: filters.search || undefined,
              }}
              texto="Crear alerta con esta búsqueda"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg font-bold text-sm bg-marca text-white hover:bg-marca-hover"
            />
          </div>

          {list.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {list.map((property) => (
                <HonestPropertyCard
                  key={property.id}
                  property={property}
                  onSelect={abrirFicha}
                  onCompare={handleCompare}
                  isComparing={compareList.some((p) => p.id === property.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No se encontraron propiedades</h3>
              <p className="text-sm text-gray-500 mb-4">Intenta ajustar los filtros o buscar en otro distrito.</p>
              <Button variant="outline" onClick={resetFilters}>Limpiar filtros</Button>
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
