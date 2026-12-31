'use client'

import { useState } from 'react'
import { BellRing } from 'lucide-react'
import { LeadDialog } from '@/components/lead/lead-dialog'

export type Criterios = { operacion?: string; tipo?: string; distrito?: string; precioMax?: number | null; texto?: string; zona?: ZonaMapa | null; legal?: string }
// Zona elegida en el mapa: «cerca de Parcona», con su centro y radio
export type ZonaMapa = { nombre: string; centro: [number, number]; radioKm: number }

const TIPO: Record<string, string> = { terreno: 'terrenos', casa: 'casas', departamento: 'departamentos', local_comercial: 'locales' }

// Resume la búsqueda en palabras: «terrenos en venta en La Tinguiña, hasta S/ 150,000»
export function describirBusqueda(c: Criterios) {
  const que = c.tipo ? TIPO[c.tipo] ?? c.tipo : 'propiedades'
  const op = c.operacion === 'alquiler' ? ' en alquiler' : c.operacion === 'venta' ? ' en venta' : ''
  const donde = c.zona ? ` cerca de ${c.zona.nombre} (${c.zona.radioKm} km a la redonda)` : c.distrito ? ` en ${c.distrito}` : ' en Ica'
  const precio = c.precioMax ? `, hasta S/ ${c.precioMax.toLocaleString('es-PE')}` : ''
  const texto = c.texto ? ` («${c.texto}»)` : ''
  return `${que}${op}${donde}${precio}${texto}`
}

// Alerta sin cuenta: la búsqueda entra a CierraLead y un asesor avisa cuando aparece algo que encaja
export function BotonAlerta({ criterios, className, texto = 'Crear alerta' }: { criterios: Criterios; className?: string; texto?: string }) {
  const [abierto, setAbierto] = useState(false)
  const busqueda = describirBusqueda(criterios)
  const extra: Record<string, string> = { 'Tipo de pedido': 'Alerta de búsqueda', 'Busca': busqueda }
  if (criterios.operacion) extra['Operación'] = criterios.operacion
  if (criterios.tipo) extra['Tipo'] = criterios.tipo
  if (criterios.distrito) extra['Distrito'] = criterios.distrito
  if (criterios.precioMax) extra['Precio máximo'] = String(criterios.precioMax)
  if (criterios.legal) extra['Papeles'] = criterios.legal
  if (criterios.zona) {
    const [lon, lat] = criterios.zona.centro.map((n) => n.toFixed(5))
    extra['Zona'] = `Cerca de ${criterios.zona.nombre}, ${criterios.zona.radioKm} km a la redonda`
    extra['Zona en el mapa'] = `https://www.google.com/maps?q=${lat},${lon}`
  }
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}
        className={className ?? 'inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl font-bold text-sm bg-marca text-white hover:bg-marca-hover'}>
        <BellRing className="w-4 h-4" /> {texto}
      </button>
      <LeadDialog
        abierto={abierto}
        onCambio={setAbierto}
        titulo={criterios.zona ? 'Te avisamos de propiedades en esta zona' : 'Te avisamos cuando aparezca'}
        descripcion={`Déjanos tu nombre y celular. Te escribimos cuando se publiquen ${busqueda}.`}
        textoBoton={criterios.zona ? 'Avísame' : 'Crear mi alerta'}
        gracias={`Te escribimos cuando se publiquen ${busqueda}.`}
        mensaje={`Alerta de búsqueda: ${busqueda}`}
        extra={extra}
      />
    </>
  )
}
