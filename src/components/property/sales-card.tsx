'use client'

import { Property } from '@/stores/property-store'
import { formatArea, formatPrice, getPropertyTypeLabel, getStatusLegalColor } from '@/lib/property-utils'
import { Building2, CalendarCheck, MapPin, Maximize } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useLeadDialog } from '@/components/lead/lead-dialog'

export const esMuestra = (p: Pick<Property, 'slug'>) => p.slug.startsWith('demo-')

export function SalesCard({ property, onSelect }: { property: Property; onSelect: (p: Property) => void }) {
  const abrir = useLeadDialog()
  const estado = getStatusLegalColor(property.statusLegal)
  return (
    <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow flex flex-col">
      <button type="button" onClick={() => onSelect(property)} className="relative aspect-[16/10] bg-gray-100 overflow-hidden text-left">
        {property.imageUrl ? (
          <img src={property.imageUrl} alt={property.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-700 to-gray-900">
            <Building2 className="w-12 h-12 text-white/40" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={`${estado.bgColor} ${estado.color} text-xs font-semibold`}>{estado.label}</Badge>
          {esMuestra(property) && <Badge className="bg-amber-100 text-amber-800 text-xs">Muestra</Badge>}
        </div>
      </button>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gray-500">{getPropertyTypeLabel(property.propertyType)}</p>
          <h3 className="text-lg font-bold text-gray-900 leading-tight">{property.title}</h3>
          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5" /> {property.district}, {property.province}
          </p>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] text-gray-500">Desde</p>
            <p className="text-2xl font-bold text-emerald-700">{formatPrice(property.price)}</p>
          </div>
          <p className="text-sm text-gray-600 flex items-center gap-1">
            <Maximize className="w-3.5 h-3.5" /> {formatArea(property.areaTotal)}
          </p>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-11" onClick={() => onSelect(property)}>Ver detalle</Button>
          <Button className="h-11 bg-emerald-600 hover:bg-emerald-700 gap-1.5" onClick={() => abrir({ proyecto: property.title, via: 'visita' })}>
            <CalendarCheck className="w-4 h-4" /> Visitar
          </Button>
        </div>
      </div>
    </div>
  )
}
