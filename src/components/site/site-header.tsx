import Link from 'next/link'
import { BRAND } from '@/lib/brand'
import { MENU } from './menu'
import { MenuMovil } from './menu-movil'
import { ContactoBoton } from './contacto-boton'

// Encabezado común: logo, menú y «Publica tu propiedad» (va a CierraLead)
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
      <div className="relative max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center shrink-0" aria-label={`${BRAND.name}, inicio`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/mipropiedad-horizontal-color.svg" alt={BRAND.name} className="h-6 w-auto md:h-7" />
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-noche">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className="hover:text-marca">
              {m.texto}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {children}
          <ContactoBoton
            texto="Publica tu propiedad"
            mensaje="Quiero publicar mi propiedad en MiPropiedad.pe"
            className="hidden lg:inline-flex h-10 items-center px-4 rounded-lg border-[1.5px] border-marca text-marca text-sm font-bold hover:bg-marca hover:text-white transition-colors"
          />
          <MenuMovil />
        </div>
      </div>
    </header>
  )
}
