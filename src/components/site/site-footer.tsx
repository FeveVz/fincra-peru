import Link from 'next/link'
import { BRAND } from '@/lib/brand'
import { Separator } from '@/components/ui/separator'

export function SiteFooter() {
  return (
    <footer className="bg-noche text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="mb-3">
              <img src="/marca/mipropiedad-horizontal-blanco.svg" alt={BRAND.name} className="h-6 w-auto" />
            </div>
            <p className="text-sm text-luz font-semibold mb-2">{BRAND.tagline}</p>
            <p className="text-xs text-white/65 leading-relaxed">
              Plataforma inmobiliaria que prioriza la transparencia, el estado legal a la vista y los datos técnicos
              por encima de la publicidad engañosa. Operamos en Ica.
            </p>
            <Link href="/propiedades" className="inline-block mt-3 text-xs font-semibold text-white hover:text-luz">
              Ver todas las propiedades →
            </Link>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Legal</h4>
            <div className="space-y-2">
              <p className="text-xs text-white/65">El Trust Score aparece solo cuando revisamos los papeles de la propiedad. En las demás, los datos legales los declara el dueño.</p>
              <p className="text-xs text-white/65">Las calculadoras de cierre son estimaciones basadas en tarifas promedio 2026.</p>
              <p className="text-xs text-white/65">Consulte siempre a un abogado especializado antes de realizar cualquier transacción inmobiliaria.</p>
              <Link href="/terminos" className="inline-block text-xs font-semibold text-white hover:text-luz">Términos y condiciones</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Contacto</h4>
            <div className="space-y-2">
              {BRAND.email && <p className="text-xs text-white/65">{BRAND.email}</p>}
              <p className="text-xs text-white/65">{BRAND.city}</p>
            </div>
          </div>
        </div>
        <Separator className="my-6 bg-white/15" />
        <p className="text-[11px] text-white/50 text-center">
          © {new Date().getFullYear()} {BRAND.name}. Todos los derechos reservados. Los datos mostrados son informativos y no constituyen oferta legal.
        </p>
      </div>
    </footer>
  )
}
