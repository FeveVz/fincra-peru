import { HonestPropertyCard } from '@/components/property/honest-property-card'
import type { Property } from '@/stores/property-store'

export function Destacadas({ lista }: { lista: Property[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">
      {lista.map((p) => <HonestPropertyCard key={p.id} property={p} />)}
    </div>
  )
}
