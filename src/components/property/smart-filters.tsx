'use client'

import { Search, X, SlidersHorizontal, TrendingDown, Shield, BadgeCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { FILTROS_VACIOS, ORDENES, hayFiltros, type Filtros } from '@/lib/filtros'

interface Props {
  filtros: Filtros
  onCambio: (parte: Partial<Filtros>) => void
  onLimpiar: () => void
  total: number
  distritos: string[]
}

// Atajos: se prenden y se apagan al tocarlos
const ATAJOS: { t: string; icono: typeof Shield; pone: Partial<Filtros> }[] = [
  { t: 'Mayor seguridad legal', icono: Shield, pone: { orden: 'papeles' } },
  { t: 'Bajo el precio de su zona', icono: TrendingDown, pone: { orden: 'bajo_zona' } },
  { t: 'Solo saneados', icono: BadgeCheck, pone: { legal: 'Saneado' } },
]

const PRECIOS = [80000, 150000, 250000, 400000]
const PRECIOS_ALQUILER = [800, 1500, 3000, 5000]
const soles = (n: number) => `S/ ${n.toLocaleString('es-PE')}`

type Opcion = [valor: string, texto: string]
function Filtro({ nombre, valor, opciones, ancho, onCambio }: { nombre: string; valor: string; opciones: Opcion[]; ancho: string; onCambio: (v: string) => void }) {
  return (
    <Select value={valor} onValueChange={onCambio}>
      <SelectTrigger className={`${ancho} h-9 text-xs bg-white`} aria-label={nombre}>
        <SelectValue placeholder={nombre} />
      </SelectTrigger>
      <SelectContent>
        {opciones.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

export function SmartFilters({ filtros, onCambio, onLimpiar, total, distritos }: Props) {
  const topes = filtros.operacion === 'alquiler' ? PRECIOS_ALQUILER : PRECIOS
  // El precio que llega desde la portada o de un link compartido siempre aparece como opción
  const precios = filtros.precio && !topes.includes(filtros.precio) ? [...topes, filtros.precio].sort((a, b) => a - b) : topes

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Busca por distrito, zona o tipo (ej. terreno Pueblo Nuevo)"
          aria-label="Buscar propiedades"
          value={filtros.q}
          onChange={(e) => onCambio({ q: e.target.value })}
          className="pl-10 pr-10 h-11 bg-white"
        />
        {filtros.q && (
          <Button variant="ghost" size="sm" aria-label="Borrar la búsqueda" className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 p-0" onClick={() => onCambio({ q: '' })}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {ATAJOS.map(({ t, icono: Icono, pone }) => {
          const [k, v] = Object.entries(pone)[0] as [keyof Filtros, string]
          const activo = filtros[k] === v
          return (
            <Button key={t} variant={activo ? 'default' : 'outline'} size="sm" aria-pressed={activo} className="text-xs h-9"
              onClick={() => onCambio(activo ? { [k]: FILTROS_VACIOS[k] } : pone)}>
              <Icono className="w-3.5 h-3.5 mr-1.5" />
              {t}
            </Button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <SlidersHorizontal className="w-4 h-4" />
          <span className="font-medium">Filtros:</span>
        </div>
        <Filtro nombre="Venta o alquiler" ancho="w-[150px]" valor={filtros.operacion} onCambio={(operacion) => onCambio({ operacion })}
          opciones={[['all', 'Venta y alquiler'], ['venta', 'En venta'], ['alquiler', 'En alquiler']]} />
        <Filtro nombre="Distrito" ancho="w-[160px]" valor={filtros.distrito} onCambio={(distrito) => onCambio({ distrito })}
          opciones={[['all', 'Todos los distritos'], ...distritos.map((d): Opcion => [d, d])]} />
        <Filtro nombre="Tipo de propiedad" ancho="w-[150px]" valor={filtros.tipo} onCambio={(tipo) => onCambio({ tipo })}
          opciones={[['all', 'Todos los tipos'], ['terreno', 'Terreno'], ['casa', 'Casa'], ['departamento', 'Departamento'], ['local_comercial', 'Local comercial'], ['oficina', 'Oficina']]} />
        <Filtro nombre="Precio máximo" ancho="w-[150px]" valor={filtros.precio ? String(filtros.precio) : 'all'} onCambio={(v) => onCambio({ precio: v === 'all' ? null : Number(v) })}
          opciones={[['all', 'Cualquier precio'], ...precios.map((p): Opcion => [String(p), `Hasta ${soles(p)}`])]} />
        <Filtro nombre="Estado legal" ancho="w-[150px]" valor={filtros.legal} onCambio={(legal) => onCambio({ legal })}
          opciones={[['all', 'Todos los papeles'], ['Saneado', 'Saneado'], ['En Trámite', 'En trámite'], ['Posesión', 'Posesión']]} />
        <Filtro nombre="Ordenar por" ancho="w-[190px]" valor={filtros.orden} onCambio={(orden) => onCambio({ orden })}
          opciones={ORDENES.map((o): Opcion => [o.v, o.t])} />

        {hayFiltros(filtros) && (
          <Button variant="ghost" size="sm" className="h-9 text-xs text-red-500" onClick={onLimpiar}>
            <X className="w-3.5 h-3.5 mr-1" />
            Limpiar
          </Button>
        )}
        <Badge variant="secondary" className="ml-auto text-xs" aria-live="polite">
          {total} {total === 1 ? 'propiedad' : 'propiedades'}
        </Badge>
      </div>
    </div>
  )
}
