import Link from 'next/link'
import { BRAND } from '@/lib/brand'

// Encabezado común: logo a la portada y enlace a los resultados
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center shrink-0" aria-label={`${BRAND.name}, inicio`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/mipropiedad-horizontal-color.svg" alt={BRAND.name} className="h-6 w-auto md:h-7" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/propiedades"
            className="hidden sm:inline-flex h-8 items-center px-3 text-xs font-semibold text-noche hover:text-marca"
          >
            Propiedades en Ica
          </Link>
          {children}
        </div>
      </div>
    </header>
  )
}
