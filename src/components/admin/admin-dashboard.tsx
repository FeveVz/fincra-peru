'use client'

import {
  Building2,
  Shield,
  Star,
  MapPin,
  BarChart3,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatPrice } from '@/lib/property-utils'
import type { Property } from '@/stores/property-store'

function resumir(todas: Property[]) {
  const revisadas = todas.filter((p) => p.papelesRevisadosEn)
  const enWeb = todas.filter((p) => p.active)
  // Lo que se puede vender hoy: sin alquileres (son montos al mes) ni vendidas
  const enVenta = enWeb.filter((p) => p.operationType !== 'alquiler' && p.estado !== 'vendida')
  const distritos: Record<string, number> = {}
  for (const p of todas) distritos[p.district] = (distritos[p.district] || 0) + 1
  const legal = (e: string) => todas.filter((p) => p.statusLegal === e).length
  return {
    total: todas.length,
    enWeb: enWeb.length,
    destacadas: enWeb.filter((p) => p.featured).length,
    revisadas: revisadas.length,
    trust: revisadas.length ? Math.round(revisadas.reduce((a, p) => a + p.trustScore, 0) / revisadas.length) : 0,
    valor: enVenta.reduce((a, p) => a + p.price, 0),
    distritos,
    legal: { saneado: legal('Saneado'), tramite: legal('En Trámite'), posesion: legal('Posesión') },
  }
}

export function AdminDashboard({ propiedades, cargando }: { propiedades: Property[]; cargando: boolean }) {
  const stats = resumir(propiedades)
  const statCards = [
    {
      label: 'Total Propiedades',
      value: stats.total,
      icon: Building2,
      color: 'text-marca',
      bgColor: 'bg-gray-100',
      sublabel: `${stats.enWeb} en la web`,
    },
    {
      label: 'Valor en venta',
      value: formatPrice(stats.valor),
      icon: BarChart3,
      color: 'text-verificado',
      bgColor: 'bg-verificado/10',
      sublabel: 'Sin alquileres ni vendidas',
    },
    {
      label: 'Papeles revisados',
      value: stats.revisadas,
      icon: Shield,
      color: stats.revisadas ? 'text-verificado' : 'text-amber-700',
      bgColor: stats.revisadas ? 'bg-verificado/10' : 'bg-amber-50',
      sublabel: stats.revisadas ? `de ${stats.total} · Trust Score promedio ${stats.trust}` : `de ${stats.total} totales`,
    },
    {
      label: 'Propiedades Destacadas',
      value: stats.destacadas,
      icon: Star,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      sublabel: `de ${stats.total} totales`,
    },
  ]

  return (
    <div className={`space-y-6 ${cargando && !propiedades.length ? 'opacity-50' : ''}`} aria-busy={cargando}>
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.label} className="p-4 border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">
                {card.label}
              </span>
              <div className={`w-8 h-8 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
            </div>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{card.sublabel}</p>
          </Card>
        ))}
      </div>

      {/* Distribution Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Por distrito */}
        <Card className="p-5 border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-500" />
            Por distrito
          </h3>
          <div className="space-y-2">
            {Object.entries(stats.distritos)
              .sort((a, b) => b[1] - a[1])
              .map(([distrito, count]) => {
                const pct = stats.total > 0 ? (count / stats.total) * 100 : 0
                return (
                  <div key={distrito} className="flex items-center gap-3">
                    <span className="text-xs text-gray-600 w-28 shrink-0">{distrito}</span>
                    <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-marca rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-gray-700 w-12 text-right">{count}</span>
                  </div>
                )
              })}
          </div>
        </Card>

        {/* By Legal Status */}
        <Card className="p-5 border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-gray-500" />
            Estado Legal
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Saneado', count: stats.legal.saneado, color: 'bg-verificado', textColor: 'text-verificado' },
              { label: 'En Trámite', count: stats.legal.tramite, color: 'bg-amber-500', textColor: 'text-amber-700' },
              { label: 'Posesión', count: stats.legal.posesion, color: 'bg-red-500', textColor: 'text-red-700' },
            ].map((item) => {
              const pct = stats.total > 0 ? (item.count / stats.total) * 100 : 0
              return (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`text-xs font-medium w-20 shrink-0 ${item.textColor}`}>{item.label}</span>
                  <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 w-12 text-right">{item.count}</span>
                </div>
              )
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-400">Saneadas</span>
              <span className="text-sm font-bold text-verificado">
                {stats.total > 0 ? Math.round((stats.legal.saneado / stats.total) * 100) : 0}%
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
