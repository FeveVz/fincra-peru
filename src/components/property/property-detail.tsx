'use client'

import { BotonFavorito } from './boton-favorito'
import { BotonCompartir } from './boton-compartir'
import { useState } from 'react'
import { Galeria } from './galeria'
import { BotonComparar } from './boton-comparar'
import { videoEmbed } from '@/lib/video'
import Link from 'next/link'
import { LeadDialog } from '@/components/lead/lead-dialog'
import { Property } from '@/stores/property-store'
import { TrustScoreWidget } from './trust-score-widget'
import {
  formatPrice,
  formatArea,
  formatPricePerM2,
  getPropertyTypeLabel,
  getEstadoComercial,
  nombreServicio,
  servicioDisponible,
  parseJSON,
} from '@/lib/property-utils'
import {
  MapPin,
  Ruler,
  BedDouble,
  Bath,
  Car,
  Layers,
  Calendar,
  Hammer,
  ArrowLeft,
  MessageCircle,
  Play,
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
  const video = property.droneVideoUrl ? videoEmbed(property.droneVideoUrl) : null
  const vendida = estado.valor === 'vendida'

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2">
          <div className="flex items-center gap-2 mr-auto">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 px-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="max-[374px]:sr-only">Volver</span>
            </Button>
            <Link href="/" className="hidden sm:block" aria-label="MiPropiedad.pe, inicio">
              <img src="/marca/mipropiedad-horizontal-color.svg" alt="MiPropiedad.pe" className="h-6 w-auto" />
            </Link>
          </div>
          <BotonComparar id={property.id} largo />
          <BotonFavorito id={property.id} conTexto />
          <BotonCompartir titulo={property.title} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Galeria fotos={images} titulo={property.title} />

            {/* Title Section */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="bg-noche text-white text-xs">
                  {getPropertyTypeLabel(property.propertyType)}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {alquiler ? 'En Alquiler' : 'En Venta'}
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
                {Number(property.areaBuilt) > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Área Construida</p>
                    <p className="text-lg font-bold text-gray-900">{formatArea(Number(property.areaBuilt))}</p>
                  </div>
                )}
                {Number(property.areaFront) > 0 && (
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
                {Number(property.dormitorios) > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Dormitorios</p>
                    <div className="flex items-center gap-1">
                      <BedDouble className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.dormitorios}</p>
                    </div>
                  </div>
                )}
                {Number(property.banos) > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Baños</p>
                    <div className="flex items-center gap-1">
                      <Bath className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.banos}</p>
                    </div>
                  </div>
                )}
                {Number(property.estacionamiento) > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">Estacionamiento</p>
                    <div className="flex items-center gap-1">
                      <Car className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.estacionamiento}</p>
                    </div>
                  </div>
                )}
                {Number(property.pisos) > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs text-gray-400 uppercase font-medium mb-1">{property.propertyType === 'departamento' ? 'Piso' : 'Pisos'}</p>
                    <div className="flex items-center gap-1">
                      <Layers className="w-5 h-5 text-gray-400" />
                      <p className="text-lg font-bold text-gray-900">{property.pisos}</p>
                    </div>
                  </div>
                )}
                {Number(property.anoConstruccion) > 0 && (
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

            {property.description?.trim() && (
              <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Descripción</h2>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{property.description.trim()}</p>
              </div>
            )}

            {/* Tabs for more details */}
            <Tabs defaultValue="services">
              <TabsList className="w-full">
                <TabsTrigger value="services" className="flex-1">Servicios</TabsTrigger>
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
                        !servicioDisponible(value)
                          ? 'border-red-200 bg-red-50'
                          : 'border-emerald-200 bg-emerald-50'
                      }`}
                    >
                      <span className="text-xs font-medium uppercase text-gray-500">{nombreServicio(key)}</span>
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
                {video && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
                      <Play className="w-4 h-4" />
                      Video
                    </h4>
                    <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                      <iframe
                        src={video}
                        className="w-full h-full"
                        allowFullScreen
                        title="Video de la propiedad"
                      />
                    </div>
                  </div>
                )}
                {!property.kuulaUrl && !video && (
                  <p className="text-sm text-gray-500">Esta propiedad todavía no tiene video ni tour.</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-4">
            {/* Trust Score Widget */}
            <TrustScoreWidget
              score={property.trustScore}
              revisadosEn={property.papelesRevisadosEn}
              statusLegal={property.statusLegal}
              cargasLegales={property.cargasLegales}
              certificadoBusqueda={property.certificadoBusqueda}
            />

            {/* Price Summary */}
            <div className="rounded-xl border border-gray-200 p-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Resumen de Precio</h3>
              <p className="text-2xl font-bold text-gray-900 mb-1">{formatPrice(property.price)}{alquiler ? ' al mes' : ''}</p>
              {!alquiler && <p className="text-sm text-gray-500">{formatPricePerM2(property.precioM2)}</p>}
              {Number(property.impuestoPredial) > 0 && (
                <>
                  <Separator className="my-3" />
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Impuesto Predial/año</span>
                    <span className="font-semibold">{formatPrice(Number(property.impuestoPredial))}</span>
                  </div>
                </>
              )}
              {!vendida && property.comparisonMarket != null && (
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
                  : `Propiedad: ${property.title} (${property.papelesRevisadosEn ? `Trust Score ${property.trustScore}/100` : 'papeles declarados por el dueño'})`
              }
            />
          </div>
        </div>
      </div>
    </div>
  )
}
