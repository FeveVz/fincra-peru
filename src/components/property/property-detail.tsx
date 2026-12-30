'use client'

import { BotonFavorito } from './boton-favorito'
import { BotonCompartir } from './boton-compartir'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePropertyStore } from '@/stores/property-store'
import { GitCompareArrows } from 'lucide-react'
import { LeadDialog } from '@/components/lead/lead-dialog'
import { Property } from '@/stores/property-store'
import { TrustScoreWidget } from './trust-score-widget'
import {
  formatPrice,
  formatArea,
  formatPricePerM2,
  formatPriceDetailed,
  getPropertyTypeLabel,
  getEstadoComercial,
  parseJSON,
} from '@/lib/property-utils'
import {
  MapPin,
  Maximize,
  Ruler,
  BedDouble,
  Bath,
  Car,
  Building2,
  Calendar,
  Hammer,
  ArrowLeft,
  MessageCircle,
  Play,
  Eye,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface PropertyDetailProps {
  property: Property
  onBack: () => void
}

export function PropertyDetail({ property, onBack }: PropertyDetailProps) {
  const urbanServices = parseJSON<Record<string, string>>(property.urbanServices, {})
  const features = parseJSON<string[]>(property.features, [])
  const gallery = parseJSON<string[]>(property.imageGallery, [])
  const images = Array.from(new Set([property.imageUrl, ...gallery].filter(Boolean) as string[]))
  const estado = getEstadoComercial(property.estado)
  const alquiler = property.operationType === 'alquiler'
  const [contacto, setContacto] = useState(false)
  const { compareList, toggleCompare } = usePropertyStore()
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  const comparando = montado && compareList.some((p) => p.id === property.id)
  const lleno = montado && compareList.length >= 3 && !comparando

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 px-2">
              <ArrowLeft className="w-4 h-4" />
              Volver
            </Button>
            <Link href="/" className="hidden sm:block" aria-label="MiPropiedad.pe, inicio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/marca/mipropiedad-horizontal-color.svg" alt="MiPropiedad.pe" className="h-6 w-auto" />
            </Link>
          </div>
          <Button
            variant={comparando ? 'default' : 'outline'}
            size="sm"
            disabled={lleno}
            onClick={() => toggleCompare(property)}
            className={`gap-1.5 text-xs ${comparando ? 'bg-marca hover:bg-marca-hover' : ''}`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            <span className="sm:hidden">{comparando ? 'Comparando' : lleno ? 'Lleno' : 'Comparar'}</span>
            <span className="hidden sm:inline">{comparando ? 'En el comparador' : lleno ? 'Comparador lleno (3)' : 'Agregar a comparar'}</span>
          </Button>
          <BotonFavorito property={property} conTexto />
          <BotonCompartir titulo={property.title} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 rounded-xl overflow-hidden">
              {images.length > 0 ? (
                <>
                  <div className="md:col-span-2 aspect-[16/9] overflow-hidden bg-gray-100">
                    <img
                      src={images[0]}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {images.slice(1, 4).map((img, i) => (
                    <div key={i} className="aspect-[16/9] overflow-hidden bg-gray-100">
                      <img
                        src={img}
                        alt={`${property.title} - ${i + 2}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </>
              ) : (
                <div className="md:col-span-2 aspect-[16/9] flex items-center justify-center bg-gray-200">
                  <Building2 className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* Title Section */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="bg-noche text-white text-xs">
                  {getPropertyTypeLabel(property.propertyType)}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {property.operationType === 'venta' ? 'En Venta' : 'En Alquiler'}
                </Badge>
                {estado.valor !== 'disponible' && (
                  <Badge className={`${estado.clase} text-xs`}>{estado.label}</Badge>
                )}
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{property.title}</h1>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="w-4 h-4" />
                <span>
                  {property.address && `${property.address}, `}
                  {property.district}, {property.province}, {property.department}
                </span>
              </div>
            </div>

            <Separator />

            {/* Honest Technical Sheet */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Ruler className="w-5 h-5" />
                Ficha Técnica Honesta
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 uppercase font-medium mb-1">{alquiler ? 'Alquiler al mes' : 'Precio Total'}</p>
                  <p className="text-lg font-bold text-gray-900">{formatPrice(property.price)}</p>
                </div>
                {!alquiler && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Precio/m²</p>
                    <p className="text-lg font-bold text-gray-900">{formatPricePerM2(property.precioM2)}</p>
                  </div>
                )}
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 uppercase font-medium mb-1">Área Total</p>
                  <p className="text-lg font-bold text-gray-900">{formatArea(property.areaTotal)}</p>
                </div>
                {property.areaBuilt && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Área Construida</p>
                    <p className="text-lg font-bold text-gray-900">{formatArea(property.areaBuilt)}</p>
                  </div>
                )}
                {property.areaFront && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Frente</p>
                    <p className="text-lg font-bold text-gray-900">{property.areaFront} m</p>
                  </div>
                )}
                {property.fondo ? (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Fondo</p>
                    <p className="text-lg font-bold text-gray-900">{property.fondo} m</p>
                  </div>
                ) : null}
                {property.zonificacion ? (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Zonificación</p>
                    <p className="text-lg font-bold text-gray-900">{property.zonificacion.split(' · ')[0]}</p>
                    {property.zonificacion.includes(' · ') && <p className="text-xs text-gray-500">{property.zonificacion.split(' · ')[1]}</p>}
                  </div>
                ) : null}
                {property.dormitorios && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Dormitorios</p>
                    <div className="flex items-center gap-1">
                      <BedDouble className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.dormitorios}</p>
                    </div>
                  </div>
                )}
                {property.banos && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Baños</p>
                    <div className="flex items-center gap-1">
                      <Bath className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.banos}</p>
                    </div>
                  </div>
                )}
                {property.estacionamiento && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Estacionamiento</p>
                    <div className="flex items-center gap-1">
                      <Car className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.estacionamiento}</p>
                    </div>
                  </div>
                )}
                {property.anoConstruccion && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Año Construcción</p>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.anoConstruccion}</p>
                    </div>
                  </div>
                )}
                {property.materialConstruccion && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Material</p>
                    <div className="flex items-center gap-1">
                      <Hammer className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900 capitalize">{property.materialConstruccion}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Technical Description */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Descripción Técnica</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{property.description}</p>
            </div>

            {/* Tabs for more details */}
            <Tabs defaultValue="services">
              <TabsList className="w-full">
                <TabsTrigger value="services" className="flex-1">Servicios Urbanos</TabsTrigger>
                <TabsTrigger value="features" className="flex-1">Características</TabsTrigger>
                <TabsTrigger value="media" className="flex-1">Multimedia</TabsTrigger>
              </TabsList>

              <TabsContent value="services" className="mt-4">
                {Object.keys(urbanServices).length === 0 && <p className="text-sm text-gray-500">Consulta los servicios con un asesor.</p>}
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(urbanServices).map(([key, value]) => (
                    <div
                      key={key}
                      className={`flex flex-col gap-0.5 p-3 rounded-lg border ${
                        value === 'No disponible' || value === 'Sin cobertura'
                          ? 'border-red-200 bg-red-50'
                          : 'border-emerald-200 bg-emerald-50'
                      }`}
                    >
                      <span className="text-xs font-medium uppercase text-gray-500">{key === 'desague' ? 'Desagüe' : key}</span>
                      <span className="text-sm font-semibold text-gray-800">{value}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="features" className="mt-4">
                {features.length === 0 && <p className="text-sm text-gray-500">Consulta las características con un asesor.</p>}
                <div className="flex flex-wrap gap-2">
                  {features.map((feature, i) => (
                    <Badge key={i} variant="outline" className="px-3 py-1.5 text-sm">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="media" className="mt-4 space-y-4">
                {property.kuulaUrl && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Tour 360°</h4>
                    <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                      <iframe
                        src={`https://www.kuula.co/share/collection/${property.kuulaUrl}`}
                        className="w-full h-full"
                        allowFullScreen
                        title="Tour 360°"
                      />
                    </div>
                  </div>
                )}
                {property.droneVideoUrl && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
                      <Play className="w-4 h-4" />
                      Video Drone - Entorno
                    </h4>
                    <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                      <iframe
                        src={property.droneVideoUrl}
                        className="w-full h-full"
                        allowFullScreen
                        title="Video Drone"
                      />
                    </div>
                  </div>
                )}
                {!property.kuulaUrl && !property.droneVideoUrl && (
                  <p className="text-sm text-gray-500">No hay multimedia disponible para esta propiedad.</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-4">
            {/* Trust Score Widget */}
            <TrustScoreWidget
              score={property.trustScore}
              statusLegal={property.statusLegal}
              cargasLegales={property.cargasLegales}
              certificadoBusqueda={property.certificadoBusqueda}
            />

            {/* Price Summary */}
            <div className="rounded-xl border border-gray-200 p-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Resumen de Precio</h3>
              <p className="text-2xl font-bold text-gray-900 mb-1">{formatPrice(property.price)}{alquiler ? ' al mes' : ''}</p>
              {!alquiler && <p className="text-sm text-gray-500">{formatPricePerM2(property.precioM2)}</p>}
              {property.impuestoPredial && (
                <>
                  <Separator className="my-3" />
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Impuesto Predial/año</span>
                    <span className="font-semibold">{formatPrice(property.impuestoPredial)}</span>
                  </div>
                </>
              )}
              {property.comparisonMarket !== null && (
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-500">vs. Promedio de Zona</span>
                  <span className={`font-semibold ${property.comparisonMarket < 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {property.comparisonMarket > 0 ? '+' : ''}{property.comparisonMarket.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            {/* Llamada a la acción: el contacto entra a CierraLead */}
            <button
              type="button"
              onClick={() => setContacto(true)}
              className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-marca hover:bg-marca-hover text-white font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              {estado.valor === 'vendida'
                ? 'Quiero una propiedad similar'
                : estado.valor === 'separada'
                ? 'Avísame si se libera'
                : 'Solicitar Asesoría Técnica'}
            </button>
            <LeadDialog
              abierto={contacto}
              onCambio={setContacto}
              proyecto={property.title}
              mensaje={
                estado.valor === 'vendida'
                  ? `Busca algo similar a: ${property.title} (vendida)`
                  : estado.valor === 'separada'
                  ? `Avisar si se libera: ${property.title} (separada)`
                  : `Propiedad: ${property.title} (Trust Score ${property.trustScore}/100)`
              }
            />
            <p className="text-[11px] text-gray-400 text-center">
              Se enviará: propiedad &quot;{property.title}&quot; con Trust Score {property.trustScore}/100
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
