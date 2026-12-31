'use client'

import Link from 'next/link'
import { AlertTriangle, CheckCircle2, MapPin, Shield, Star, XCircle } from 'lucide-react'
import { MAX_COMPARAR, type Property } from '@/stores/property-store'
import { formatArea, formatPrice, formatPricePerM2, getEstadoComercial, getPropertyTypeLabel, getTrustLevel, parseJSON, servicioDisponible } from '@/lib/property-utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Foto } from '@/components/site/foto'

interface Props {
  properties: Property[]
  onRemove: (id: string) => void
  onClear: () => void
}

const esAlquiler = (p: Property) => p.operationType === 'alquiler'

// «numero» define cuál lleva la estrella: se marca solo si hay con qué comparar
interface Fila {
  t: string
  numero?: (p: Property) => number | null
  mejor?: 'menor' | 'mayor'
  valor: (p: Property) => React.ReactNode
}

const SinDato = () => <span className="text-gray-400">Sin dato</span>

function filas(lista: Property[]): Fila[] {
  // Un alquiler mensual y un precio de venta no se comparan entre sí
  const mismaOperacion = lista.every((p) => esAlquiler(p) === esAlquiler(lista[0]))
  return [
    { t: 'Operación', valor: (p) => (esAlquiler(p) ? 'En alquiler' : 'En venta') },
    { t: 'Tipo', valor: (p) => getPropertyTypeLabel(p.propertyType) },
    { t: 'Precio', numero: mismaOperacion ? (p) => p.price : undefined, mejor: 'menor', valor: (p) => `${formatPrice(p.price)}${esAlquiler(p) ? ' al mes' : ''}` },
    { t: 'Precio por m²', numero: (p) => (esAlquiler(p) ? null : p.precioM2), mejor: 'menor', valor: (p) => (esAlquiler(p) ? <span className="text-gray-400">No aplica</span> : formatPricePerM2(p.precioM2)) },
    { t: 'Área total', numero: (p) => p.areaTotal, mejor: 'mayor', valor: (p) => formatArea(p.areaTotal) },
    {
      t: 'Frente a su zona', numero: (p) => p.comparisonMarket ?? null, mejor: 'menor',
      valor: (p) => {
        const c = p.comparisonMarket
        if (c == null) return <SinDato />
        return <span className={c < 0 ? 'text-emerald-600' : c > 5 ? 'text-red-600' : ''}>{c > 0 ? '+' : ''}{c.toFixed(1)}%</span>
      },
    },
    {
      t: 'Trust Score', numero: (p) => (p.papelesRevisadosEn ? p.trustScore : null), mejor: 'mayor',
      valor: (p) => {
        if (!p.papelesRevisadosEn) return <span className="text-gray-500">Sin puntaje: papeles sin revisar</span>
        const n = getTrustLevel(p.trustScore)
        return <span className={`inline-flex items-center gap-1.5 font-bold ${n.color}`}><Shield className="w-4 h-4" />{p.trustScore}/100 · {n.label}</span>
      },
    },
    {
      t: 'Estado legal',
      valor: (p) => (
        <span className="inline-flex items-center gap-1">
          {!p.papelesRevisadosEn ? null : p.statusLegal === 'Saneado' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            : p.statusLegal === 'En Trámite' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            : <XCircle className="w-3.5 h-3.5 text-red-500" />}
          {p.statusLegal}{!p.papelesRevisadosEn && ' (según el dueño)'}
        </span>
      ),
    },
    {
      t: 'Servicios',
      valor: (p) => {
        const s = Object.values(parseJSON<Record<string, string>>(p.urbanServices, {}))
        if (!s.length) return <SinDato />
        const n = s.filter(servicioDisponible).length
        return <span className={n === s.length ? 'text-emerald-600' : 'text-amber-600'}>{n} de {s.length}</span>
      },
    },
  ]
}

export function PropertyComparator({ properties, onRemove, onClear }: Props) {
  const vacios = Array.from({ length: Math.max(0, MAX_COMPARAR - properties.length) }, (_, i) => i)
  const mezcla = properties.some(esAlquiler) && !properties.every(esAlquiler)
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <div className="bg-noche text-white px-5 py-3 flex items-center justify-between">
        <h2 className="font-semibold text-sm tracking-wide uppercase">Comparador</h2>
        <Button variant="ghost" size="sm" onClick={onClear} className="text-white/70 hover:text-noche h-8 text-xs">Vaciar</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="align-top">
              <th className="p-3 w-32"><span className="sr-only">Dato</span></th>
              {properties.map((p) => {
                const estado = getEstadoComercial(p.estado)
                return (
                  <th key={p.id} scope="col" className="p-3 text-center min-w-[180px] font-normal">
                    <Link href={`/propiedades/${p.slug}`} className="block group">
                      <span className="relative block aspect-[16/10] rounded-lg overflow-hidden bg-gray-100">
                        {p.imageUrl && <Foto src={p.imageUrl} alt={p.title} sizes="(min-width: 768px) 33vw, 180px" />}
                        {estado.valor !== 'disponible' && <Badge className={`absolute left-2 top-2 ${estado.clase}`}>{estado.label}</Badge>}
                      </span>
                      <span className="block mt-2 text-sm font-semibold text-gray-900 leading-tight group-hover:text-marca">{p.title}</span>
                    </Link>
                    <span className="mt-1 flex items-center justify-center gap-1 text-xs text-gray-500"><MapPin className="w-3 h-3" />{p.district}</span>
                    <Button variant="ghost" size="sm" className="mt-1 h-8 text-xs text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => onRemove(p.id)}>
                      <XCircle className="w-3.5 h-3.5 mr-0.5" /> Quitar
                    </Button>
                  </th>
                )
              })}
              {vacios.map((i) => (
                <th key={i} className="p-3 min-w-[180px] font-normal">
                  <Link href="/propiedades" className="flex aspect-[16/10] items-center justify-center rounded-lg border-2 border-dashed border-gray-200 text-xs text-gray-500 hover:border-marca hover:text-marca">
                    Agregar propiedad
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas(properties).map((f) => {
              const numeros = f.numero ? properties.map(f.numero).filter((n): n is number => n !== null) : []
              const mejor = numeros.length > 1 && new Set(numeros).size > 1 ? (f.mejor === 'menor' ? Math.min(...numeros) : Math.max(...numeros)) : null
              return (
                <tr key={f.t} className="border-t border-gray-100">
                  <th scope="row" className="p-3 text-left text-xs font-medium text-gray-500">{f.t}</th>
                  {properties.map((p) => {
                    const gana = mejor !== null && f.numero?.(p) === mejor
                    return (
                      <td key={p.id} className={`p-3 text-center text-[13px] font-medium ${gana ? 'bg-emerald-50 text-emerald-700' : 'text-gray-700'}`}>
                        <span className="inline-flex items-center gap-1.5">
                          {f.valor(p)}
                          {gana && <Star className="w-3.5 h-3.5 fill-current" aria-label="Mejor valor" />}
                        </span>
                      </td>
                    )
                  })}
                  {vacios.map((i) => <td key={i} />)}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="px-5 py-4 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
        La estrella marca el mejor valor de cada fila.{mezcla ? ' El precio no se compara porque hay propiedades en venta y en alquiler.' : ''}
      </p>
    </div>
  )
}
