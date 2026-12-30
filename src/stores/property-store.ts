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
  // disponible | separada | vendida (columna opcional en la base)
  estado?: string
  vendidaEn?: string | null
  views: number
  createdAt: string
  updatedAt: string
}

interface PropertyStore {
  // Properties list
  properties: Property[]
  filteredProperties: Property[]
  selectedProperty: Property | null
  isLoading: boolean
  
  // Comparison
  compareList: Property[]
  // Favoritas (se guardan en el navegador, sin cuenta)
  favoritos: Property[]
  
  // Filters
  filters: {
    department: string
    district: string
    propertyType: string
    operation: string
    statusLegal: string
    sortBy: string
    search: string
    minTrust: number | null
    maxPrice: number | null
  }
  
  // Active view
  activeView: 'grid' | 'detail' | 'compare' | 'calculator'
  
  // Actions
  setProperties: (properties: Property[]) => void
  setSelectedProperty: (property: Property | null) => void
  setActiveView: (view: 'grid' | 'detail' | 'compare' | 'calculator') => void
  setFilter: (key: string, value: string | number | null) => void
  resetFilters: () => void
  setFilters: (partial: Partial<typeof defaultFilters>) => void
  toggleCompare: (property: Property) => void
  toggleFavorito: (property: Property) => void
  removeFromCompare: (id: string) => void
  clearCompare: () => void
  getCompareCount: () => number
}

export const defaultFilters = {
  department: 'all',
  district: 'all',
  propertyType: 'all',
  operation: 'all',
  statusLegal: 'all',
  sortBy: 'trust_desc',
  search: '',
  minTrust: null as number | null,
  maxPrice: null as number | null,
}

export const usePropertyStore = create<PropertyStore>()(persist((set, get) => ({
  properties: [],
  filteredProperties: [],
  selectedProperty: null,
  isLoading: false,
  compareList: [],
  favoritos: [],
  filters: defaultFilters,
  activeView: 'grid',
  
  setProperties: (properties) => {
    const { filters } = get()
    const filtered = applyFilters(properties, filters)
    set({ properties, filteredProperties: filtered })
  },
  
  setSelectedProperty: (property) => set({ selectedProperty: property, activeView: property ? 'detail' : 'grid' }),
  setActiveView: (view) => set({ activeView: view }),
  setFilter: (key, value) => {
    const newFilters = { ...get().filters, [key]: value }
    const filtered = applyFilters(get().properties, newFilters)
    set({ filters: newFilters, filteredProperties: filtered })
  },
  setFilters: (partial) => {
    const newFilters = { ...get().filters, ...partial }
    set({ filters: newFilters, filteredProperties: applyFilters(get().properties, newFilters) })
  },
  resetFilters: () => {
    const filtered = applyFilters(get().properties, defaultFilters)
    set({ filters: defaultFilters, filteredProperties: filtered })
  },
  toggleCompare: (property) => {
    const { compareList } = get()
    const exists = compareList.find((p) => p.id === property.id)
    if (exists) {
      set({ compareList: compareList.filter((p) => p.id !== property.id) })
    } else if (compareList.length < 3) {
      set({ compareList: [...compareList, property] })
    }
  },
  toggleFavorito: (property) => {
    const { favoritos } = get()
    set({ favoritos: favoritos.some((p) => p.id === property.id) ? favoritos.filter((p) => p.id !== property.id) : [property, ...favoritos].slice(0, 50) })
  },
  removeFromCompare: (id) => {
    set({ compareList: get().compareList.filter((p) => p.id !== id) })
  },
  clearCompare: () => set({ compareList: [] }),
  getCompareCount: () => get().compareList.length,
}), {
  // Comparador y favoritas se guardan en el navegador: siguen al pasar de una ficha a otra
  name: 'mp-comparar',
  partialize: (s) => ({ compareList: s.compareList, favoritos: s.favoritos }),
}))

export function applyFilters(properties: Property[], filters: typeof defaultFilters) {
  let result = [...properties]
  
  if (filters.department && filters.department !== 'all') {
    result = result.filter((p) => p.department === filters.department)
  }
  if (filters.district && filters.district !== 'all') {
    result = result.filter((p) => p.district === filters.district)
  }
  if (filters.propertyType && filters.propertyType !== 'all') {
    result = result.filter((p) => p.propertyType === filters.propertyType)
  }
  if (filters.operation && filters.operation !== 'all') {
    result = result.filter((p) => (p.operationType || 'venta') === filters.operation)
  }
  if (filters.statusLegal && filters.statusLegal !== 'all') {
    result = result.filter((p) => p.statusLegal === filters.statusLegal)
  }
  if (filters.search) {
    // Cada palabra debe aparecer en algún dato (ej. «terreno pueblo nuevo»)
    const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const words = norm(filters.search).split(/\s+/).filter(Boolean)
    result = result.filter((p) => {
      const hay = norm(
        [p.title, p.description, p.district, p.province, p.department, p.zone ?? '', p.propertyType.replace('_', ' ')].join(' ')
      )
      return words.every((w) => hay.includes(w))
    })
  }
  if (filters.maxPrice) {
    result = result.filter((p) => p.price <= (filters.maxPrice ?? Infinity))
  }
  if (filters.minTrust) {
    result = result.filter((p) => p.trustScore >= (filters.minTrust ?? 0))
  }
  
  // Sort
  switch (filters.sortBy) {
    case 'price_asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'trust_desc':
    case 'mayor_seguridad':
      result.sort((a, b) => b.trustScore - a.trustScore)
      break
    case 'plusvalia':
    case 'mejor_plusvalia':
      result.sort((a, b) => (b.comparisonMarket ?? 0) - (a.comparisonMarket ?? 0))
      break
    default:
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  // Las vendidas van al final (se muestran como referencia, no como oferta)
  const vendida = (p: Property) => (p.estado === 'vendida' ? 1 : 0)
  result.sort((a, b) => vendida(a) - vendida(b))

  return result
}
