'use client'

import { Shield, TrendingUp, FileSearch } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Property } from '@/stores/property-store'

// Portada: mensaje de marca, cifras del inventario y los 3 pilares
export function HomeHero({ list }: { list: Property[] }) {
  return (
    <>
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
            <p className="text-2xl font-bold text-white">{list.length}</p>
            <p className="text-[10px] text-white/60 uppercase tracking-wider">Propiedades</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-luz">
              {list.filter((p) => p.statusLegal === 'Saneado').length}
            </p>
            <p className="text-[10px] text-white/60 uppercase tracking-wider">Saneadas</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">
              {new Set(list.map((p) => p.district)).size}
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
    </>
  )
}
