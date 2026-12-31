import Link from 'next/link'
import { m2Principal, slugZona } from '@/lib/zonas'

// Un distrito con su precio por m². La cifra es de un solo tipo (el más publicado en venta) y lo dice
export function TarjetaZona({ d, n, m2 }: { d: string; n: number; m2: ReturnType<typeof m2Principal> }) {
  return (
    <Link href={`/ica/${slugZona(d)}`} className="rounded-xl border-[1.5px] border-gray-200 p-4 md:p-5 hover:border-marca flex flex-col">
      <h3 className="font-bold text-noche">{d}</h3>
      {m2 ? (
        <>
          <p className="text-[22px] font-bold text-noche mt-2.5">S/ {m2.r.prom.toLocaleString('es-PE')}</p>
          <p className="text-xs text-gray-500">por m² en {m2.tipo.varios} en venta</p>
        </>
      ) : (
        <p className="text-sm text-gray-500 mt-2.5">Sin precios en venta todavía</p>
      )}
      <p className="text-[13px] font-bold text-marca mt-auto pt-2">{n ? `${n} ${n === 1 ? 'propiedad' : 'propiedades'} →` : 'Ver la zona →'}</p>
    </Link>
  )
}
