'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Foto } from '@/components/site/foto'
import { BotonComparar } from './boton-comparar'
import { Property } from '@/stores/property-store'
import { BotonFavorito } from './boton-favorito'
import { TrustScoreWidget } from './trust-score-widget'
import {
  formatPrice,
  formatArea,
  formatPricePerM2,
  getPropertyTypeLabel,
  getStatusLegalColor,
  getEstadoComercial,
  nombreServicio,
  servicioDisponible,
  parseJSON,
} from '@/lib/property-utils'
import {
  MapPin,
  Ruler,
  Maximize,
  BedDouble,
  Bath,
  Car,
  Eye,
  TrendingDown,
  TrendingUp,
  Minus,
  Building2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

export function HonestPropertyCard({ property }: { property: Property }) {
  const router = useRouter()
  const ficha = `/propiedades/${property.slug}`
  const urbanServices = parseJSON<Record<string, string>>(property.urbanServices, {})
  const statusColor = getStatusLegalColor(property.statusLegal)
  const comparisonPercent = property.comparisonMarket ?? 0
  const estado = getEstadoComercial(property.estado)
  const alquiler = property.operationType === 'alquiler'

  return (
    <Card
      className="gap-0 py-0 group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border-gray-200"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) return
        router.push(ficha)
      }}
    >
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        {property.imageUrl ? (
          <Foto
            src={property.imageUrl}
            alt={property.title}
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className={`object-cover group-hover:scale-105 transition-transform duration-500 ${estado.valor === 'vendida' ? 'grayscale opacity-80' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <Building2 className="w-12 h-12 text-gray-400" />
          </div>
        )}

        {/* Trust Score Badge */}
        <div className="absolute top-3 left-3">
          <TrustScoreWidget
            score={property.trustScore}
            revisadosEn={property.papelesRevisadosEn}
            statusLegal={property.statusLegal}
            compact
          />
        </div>

        {/* Legal Status Badge */}
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className={`${statusColor.bgColor} ${statusColor.color} text-xs font-semibold`}>
            {statusColor.label}
          </Badge>
        </div>

        {/* Estado comercial: separada / vendida */}
        {estado.valor !== 'disponible' && (
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none">
            <span className={`${estado.clase} text-sm font-bold uppercase tracking-wider px-4 py-1.5 rounded-lg shadow`}>
              {estado.label}
            </span>
          </div>
        )}

        {/* Comparison Market Badge */}
        {comparisonPercent !== 0 && (
          <div className="absolute bottom-3 left-3">
            <Badge
              variant="secondary"
              className={`text-xs font-semibold ${
                comparisonPercent < 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : comparisonPercent > 5
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {comparisonPercent < 0 ? (
                <TrendingDown className="w-3 h-3 mr-1" />
              ) : comparisonPercent > 5 ? (
                <TrendingUp className="w-3 h-3 mr-1" />
              ) : (
                <Minus className="w-3 h-3 mr-1" />
              )}
              {comparisonPercent > 0 ? '+' : ''}
              {comparisonPercent.toFixed(1)}% vs zona
            </Badge>
          </div>
        )}

        {/* Property Type */}
        <div className="absolute bottom-3 right-3">
          <Badge variant="secondary" className="bg-noche text-white text-xs">
            {getPropertyTypeLabel(property.propertyType)}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-1 flex-col">
        {/* Title & Location */}
        <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2 mb-1">
          <Link href={ficha} className="hover:text-marca">
            {property.title}
          </Link>
        </h3>
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
          <MapPin className="w-3 h-3" />
          <span>{property.district}, {property.province}, {property.department}</span>
        </div>

        {/* Hard Data Grid */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-[10px] text-gray-400 uppercase font-medium">{alquiler ? 'Alquiler al mes' : 'Precio Total'}</p>
            <p className="text-sm font-bold text-gray-900">{formatPrice(property.price)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2">
            <p className="text-[10px] text-gray-400 uppercase font-medium">{alquiler ? 'Operación' : 'Precio/m²'}</p>
            <p className="text-sm font-bold text-gray-900">{alquiler ? 'En alquiler' : formatPricePerM2(property.precioM2)}</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Maximize className="w-3.5 h-3.5" />
            <span>{formatArea(property.areaTotal)}</span>
          </div>
          {Number(property.areaBuilt) > 0 && (
            <div className="flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5" />
              <span>{formatArea(Number(property.areaBuilt))} const.</span>
            </div>
          )}
          {Number(property.dormitorios) > 0 && (
            <div className="flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5" />
              <span>{property.dormitorios}D</span>
            </div>
          )}
          {Number(property.banos) > 0 && (
            <div className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5" />
              <span>{property.banos}B</span>
            </div>
          )}
          {Number(property.estacionamiento) > 0 && (
            <div className="flex items-center gap-1">
              <Car className="w-3.5 h-3.5" />
              <span>{property.estacionamiento}</span>
            </div>
          )}
        </div>

        {/* Urban Services Status */}
        {Object.keys(urbanServices).length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] text-gray-400 uppercase font-medium mb-1.5">Servicios Urbanos</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(urbanServices).map(([key, value]) => (
              <Badge
                key={key}
                variant="outline"
                className={`text-[10px] px-2 py-0 ${
                  !servicioDisponible(value)
                    ? 'border-red-200 text-red-600 bg-red-50'
                    : 'border-emerald-200 text-emerald-700 bg-emerald-50'
                }`}
              >
                {nombreServicio(key)}: {value}
              </Badge>
            ))}
          </div>
        </div>
        )}

        {/* Honest Technical Note */}
        <div className="bg-amber-50 border border-amber-100 rounded-lg p-2 mb-3">
          <p className="text-[11px] text-amber-800 leading-relaxed">
            <span className="font-semibold">Nota técnica:</span>{' '}
            {property.cargasLegales || 'Verificar documentación'}
            {property.impuestoPredial ? ` • Predial: ${formatPrice(property.impuestoPredial)}/año` : ''}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2">
          <Link href={ficha} className="flex-1 inline-flex items-center justify-center h-9 px-2 rounded-md bg-marca text-white text-xs font-bold whitespace-nowrap hover:bg-marca-hover">
            <Eye className="w-3.5 h-3.5 mr-1.5" />
            Ver ficha
          </Link>
          <BotonComparar id={property.id} />
          <BotonFavorito id={property.id} />
        </div>
      </div>
    </Card>
  )
}
