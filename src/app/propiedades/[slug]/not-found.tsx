import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-niebla px-4 text-center">
      <h1 className="text-2xl font-bold text-noche mb-2">Esta propiedad ya no está publicada</h1>
      <p className="text-sm text-gray-500 mb-6">Puede que se haya retirado. Mira las que siguen disponibles.</p>
      <Link href="/propiedades" className="h-11 px-5 inline-flex items-center rounded-xl bg-marca text-white font-semibold text-sm">
        Ver propiedades en Ica
      </Link>
    </div>
  )
}
