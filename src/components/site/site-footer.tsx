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
              <Link href="/terminos" className="inline-block text-xs font-semibold text-white hover:text-luz">Términos y condiciones</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Contacto</h4>
            <div className="space-y-2">
              <p className="text-xs text-white/65">
                WhatsApp:{' '}
                <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:text-luz">{BRAND.whatsappLabel}</a>
              </p>
              {BRAND.emails.map((e) => (
                <p key={e} className="text-xs"><a href={`mailto:${e}`} className="text-white/65 hover:text-luz">{e}</a></p>
              ))}
              <p className="text-xs text-white/65">{BRAND.city}</p>
            </div>
          </div>
        </div>
        <Separator className="my-6 bg-white/15" />
        <p className="text-[11px] text-white/50 text-center">
          © {new Date().getFullYear()} {BRAND.name}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
