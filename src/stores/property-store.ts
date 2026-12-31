import { useSyncExternalStore } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Property {
  id: string
  title: string
  slug: string
  description: string
  operationType: string
  propertyType: string
  department: string
  province: string
  district: string
  address: string | null
  latitude: number | null
  longitude: number | null
  zone: string | null
  areaTotal: number
  areaBuilt: number | null
  areaFront: number | null
  fondo?: number | null
  zonificacion?: string | null
  price: number
  precioM2: number
  trustScore: number
  // Día en que se revisaron los papeles (AAAA-MM-DD). Sin fecha: son los que declara el dueño
  papelesRevisadosEn?: string | null
  statusLegal: string
  cargasLegales: string | null
  impuestoPredial: number | null
  certificadoBusqueda: string | null
  fechaTasacion: string | null
  comparisonMarket: number | null
  urbanServices: string
  dormitorios: number | null
  banos: number | null
  estacionamiento: number | null
  pisos: number | null
  anoConstruccion: number | null
  materialConstruccion: string | null
  imageUrl: string | null
  imageGallery: string
  kuulaUrl: string | null
  droneVideoUrl: string | null
  features: string
  featured: boolean
  active: boolean
  // disponible | separada | vendida
  estado?: string
  vendidaEn?: string | null
  createdAt: string
  updatedAt: string
}

export const MAX_COMPARAR = 3
const MAX_FAVORITAS = 50

// Comparador y favoritas, guardados en este navegador (sin cuenta). Se guarda solo el
// código de cada propiedad: el precio, el estado y las fotos siempre salen de lo publicado hoy.
interface Guardados {
  comparar: string[]
  favoritas: string[]
  alternarComparar: (id: string) => void
  alternarFavorita: (id: string) => void
  vaciarComparar: () => void
  // Quita las que ya no están publicadas
  depurar: (vigentes: string[]) => void
}

const useGuardadosStore = create<Guardados>()(
  persist(
    (set, get) => ({
      comparar: [],
      favoritas: [],
      alternarComparar: (id) => {
        const { comparar } = get()
        if (comparar.includes(id)) set({ comparar: comparar.filter((x) => x !== id) })
        else if (comparar.length < MAX_COMPARAR) set({ comparar: [...comparar, id] })
      },
      alternarFavorita: (id) => {
        const { favoritas } = get()
        set({ favoritas: favoritas.includes(id) ? favoritas.filter((x) => x !== id) : [id, ...favoritas].slice(0, MAX_FAVORITAS) })
      },
      vaciarComparar: () => set({ comparar: [] }),
      depurar: (vigentes) => {
        const { comparar, favoritas } = get()
        const c = comparar.filter((id) => vigentes.includes(id))
        const f = favoritas.filter((id) => vigentes.includes(id))
        if (c.length !== comparar.length || f.length !== favoritas.length) set({ comparar: c, favoritas: f })
      },
    }),
    {
      name: 'mp-comparar',
      version: 1,
      partialize: (s) => ({ comparar: s.comparar, favoritas: s.favoritas }),
      // Antes se guardaba la propiedad entera (con su precio de ese día)
      migrate: (viejo) => {
        const v = (viejo ?? {}) as { compareList?: { id: string }[]; favoritos?: { id: string }[] }
        return { comparar: (v.compareList ?? []).map((p) => p.id), favoritas: (v.favoritos ?? []).map((p) => p.id) } as Guardados
      },
    },
  ),
)

// En el servidor no hay nada guardado: hasta que la página carga en el navegador, todo va vacío
const sinCambios = () => () => {}
export function useMontado() {
  return useSyncExternalStore(sinCambios, () => true, () => false)
}

export function useGuardados() {
  const s = useGuardadosStore()
  const montado = useMontado()
  const nada: string[] = []
  return montado ? { ...s, montado } : { ...s, montado, comparar: nada, favoritas: nada }
}
