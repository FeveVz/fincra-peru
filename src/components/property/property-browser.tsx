'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { usePropertyStore, Property, applyFilters, defaultFilters } from '@/stores/property-store'
import { HonestPropertyCard } from '@/components/property/honest-property-card'
import { PropertyComparator } from '@/components/property/property-comparator'
import { ClosingCalculator } from '@/components/property/closing-calculator'
import { SmartFilters } from '@/components/property/smart-filters'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { FloatingContact } from '@/components/site/floating-contact'
import { HomeHero } from '@/components/site/home-hero'
import { GitCompareArrows, Calculator, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Filtros que viajan en la URL de /propiedades (se pueden compartir)
const URL_KEYS: Record<string, keyof typeof defaultFilters> = {
  q: 'search',
  distrito: 'district',
  tipo: 'propertyType',
  legal: 'statusLegal',
  orden: 'sortBy',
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
    removeFromCompare,
    clearCompare,
  } = usePropertyStore()

  // Carga: datos del servidor + filtros de la URL
  useEffect(() => {
    setProperties(initial)
    const fromUrl: Partial<typeof defaultFilters> = { ...defaultFilters }
    if (syncUrl) {
      for (const [param, key] of Object.entries(URL_KEYS)) {
        const v = searchParams.get(param)
        if (v) (fromUrl as Record<string, unknown>)[key] = v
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

  const handleCompare = (property: Property) => {
    toggleCompare(property)
    if (compareList.length === 0 || (compareList.length < 3 && !compareList.find((p) => p.id === property.id))) {
      setActiveView('compare')
    }
  }

  const abrirFicha = (property: Property) => router.push(`/propiedades/${property.slug}`)

  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      <SiteHeader>
        {compareList.length > 0 && (
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => setActiveView('compare')}>
            <GitCompareArrows className="w-3.5 h-3.5" />
            Comparar ({compareList.length}/3)
          </Button>
        )}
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
                Propiedades en venta en Ica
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

        {compareList.length > 0 && activeView === 'compare' && (
          <section className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <PropertyComparator properties={compareList} onRemove={removeFromCompare} onClear={clearCompare} />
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
      <FloatingContact />
    </div>
  )
}
