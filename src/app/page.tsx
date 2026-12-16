'use client'

import { useState, useCallback, useEffect } from 'react'
import { usePropertyStore, Property } from '@/stores/property-store'
import { HonestPropertyCard } from '@/components/property/honest-property-card'
import { PropertyDetail } from '@/components/property/property-detail'
import { PropertyComparator } from '@/components/property/property-comparator'
import { ClosingCalculator } from '@/components/property/closing-calculator'
import { SmartFilters } from '@/components/property/smart-filters'
import {
  MessageCircle,
  Shield,
  GitCompareArrows,
  Calculator,
  Building2,
  TrendingUp,
  FileSearch,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BRAND } from '@/lib/brand'
import { LeadDialog } from '@/components/lead/lead-dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export default function HomePage() {
  const [contacto, setContacto] = useState(false)
  const {
    filteredProperties,
    compareList,
    selectedProperty,
    filters,
    activeView,
    setProperties,
    setSelectedProperty,
    setActiveView,
    setFilter,
    resetFilters,
    toggleCompare,
    removeFromCompare,
    clearCompare,
  } = usePropertyStore()

  const fetchProperties = useCallback(async () => {
    try {
      const res = await fetch('/api/properties')
      const data = await res.json()
      if (data.properties) {
        setProperties(data.properties)
      }
    } catch (error) {
      console.error('Error fetching properties:', error)
    }
  }, [setProperties])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      fetchProperties()
    }
  }, [fetchProperties])

  const handleCompare = (property: Property) => {
    toggleCompare(property)
    if (compareList.length === 0 || (compareList.length < 3 && !compareList.find((p) => p.id === property.id))) {
      setActiveView('compare')
    }
  }

  const handleSelectProperty = (property: Property) => {
    setSelectedProperty(property)
  }

  // Detail View (overlay)
  if (activeView === 'detail' && selectedProperty) {
    return (
      <PropertyDetail
        property={selectedProperty}
        onBack={() => {
          setSelectedProperty(null)
          setActiveView('grid')
        }}
      />
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/mipropiedad-horizontal-color.svg" alt={BRAND.name} className="h-6 w-auto md:h-7" />
          </h1>

          <div className="flex items-center gap-2">
            {compareList.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5"
                onClick={() => setActiveView('compare')}
              >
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
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white">
          <div className="fachada-ventanas relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 pt-10 pb-8 relative">
            {/* Ventana encendida */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/mipropiedad-simbolo-color.svg" alt="" aria-hidden="true" className="hidden lg:block absolute right-12 top-12 w-32 h-32 drop-shadow-[0_0_40px_rgba(255,200,97,0.45)]" />
            <div className="text-center max-w-2xl mx-auto mb-8">
              <Badge variant="outline" className="mb-4 text-xs border-white/30 text-white/90 bg-white/5">
                <Shield className="w-3 h-3 mr-1" />
                Plataforma de confianza inmobiliaria
              </Badge>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-3 tracking-tight">
                Compara con calma,<br /> <span className="text-luz">elige con alma.</span>
              </h2>
              <p className="text-sm md:text-base text-white/75 leading-relaxed">
                Compra informado. Vive tranquilo. Fichas técnicas con verificación legal,
                precios transparentes y comparador, sin sorpresas después de firmar.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{filteredProperties.length}</p>
                <p className="text-[10px] text-white/60 uppercase tracking-wider">Propiedades</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-luz">
                  {filteredProperties.filter((p) => p.statusLegal === 'Saneado').length}
                </p>
                <p className="text-[10px] text-white/60 uppercase tracking-wider">Saneadas</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  {new Set(filteredProperties.map((p) => p.district)).size}
                </p>
                <p className="text-[10px] text-white/60 uppercase tracking-wider">Distritos</p>
              </div>
            </div>
          </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 pt-8 pb-8">

            {/* Trust Philosophy */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-8">
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-lg bg-marca/10 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-marca" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">Trust Score</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Algoritmo de confianza basado en validación legal documentada.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-lg bg-marca/10 flex items-center justify-center shrink-0">
                  <FileSearch className="w-5 h-5 text-marca" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">Ficha Técnica Honesta</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Datos duros primero: metraje, cargas legales, impuestos reales.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-lg bg-marca/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-marca" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">Comparador Objetivo</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Compara hasta 3 propiedades basándote en rentabilidad y seguridad.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Calculator Section */}
        {activeView === 'calculator' && (
          <section className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="max-w-xl mx-auto">
                <ClosingCalculator />
              </div>
            </div>
          </section>
        )}

        {/* Comparator Section */}
        {compareList.length > 0 && activeView === 'compare' && (
          <section className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-6">
              <PropertyComparator
                properties={compareList}
                onRemove={removeFromCompare}
                onClear={clearCompare}
              />
            </div>
          </section>
        )}

        {/* Properties Section */}
        <section className="max-w-7xl mx-auto px-4 py-6">
          <SmartFilters
            filters={filters}
            onFilterChange={setFilter}
            onReset={resetFilters}
            totalResults={filteredProperties.length}
          />

          {filteredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {filteredProperties.map((property) => (
                <HonestPropertyCard
                  key={property.id}
                  property={property}
                  onSelect={handleSelectProperty}
                  onCompare={handleCompare}
                  isComparing={compareList.some((p) => p.id === property.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-700 mb-1">No se encontraron propiedades</h3>
              <p className="text-sm text-gray-500 mb-4">
                Intenta ajustar los filtros o buscar en otra zona.
              </p>
              <Button variant="outline" onClick={resetFilters}>
                Limpiar filtros
              </Button>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-noche text-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/marca/mipropiedad-horizontal-blanco.svg" alt={BRAND.name} className="h-6 w-auto" />
              </div>
              <p className="text-sm text-luz font-semibold mb-2">{BRAND.tagline}</p>
              <p className="text-xs text-white/65 leading-relaxed">
                Plataforma inmobiliaria que prioriza la transparencia, la verificación legal y los datos técnicos
                por encima de la publicidad engañosa. Operamos en Ica.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Legal</h4>
              <div className="space-y-2">
                <p className="text-xs text-white/65">Los Trust Scores son indicativos informativos basados en verificación documentaria.</p>
                <p className="text-xs text-white/65">Las calculadoras de cierre son estimaciones basadas en tarifas promedio 2026.</p>
                <p className="text-xs text-white/65">Consulte siempre a un abogado especializado antes de realizar cualquier transacción inmobiliaria.</p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Contacto</h4>
              <div className="space-y-2">
                {BRAND.email && <p className="text-xs text-white/65">{BRAND.email}</p>}
                <p className="text-xs text-white/65">{BRAND.city}</p>
              </div>
            </div>
          </div>
          <Separator className="my-6 bg-white/15" />
          <p className="text-[11px] text-white/50 text-center">
            © {new Date().getFullYear()} {BRAND.name}. Todos los derechos reservados. Los datos mostrados son informativos y no constituyen oferta legal.
          </p>
        </div>
      </footer>

      {/* Botón flotante: abre el formulario y el contacto entra a CierraLead */}
      <button
        type="button"
        onClick={() => setContacto(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-marca hover:bg-marca-hover text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center group"
        aria-label="Solicitar asesoría técnica"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute right-full mr-3 bg-noche text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Asesoría técnica
        </span>
      </button>
      <LeadDialog abierto={contacto} onCambio={setContacto} mensaje="Asesoría inmobiliaria técnica (botón flotante)" />
    </div>
  )
}
