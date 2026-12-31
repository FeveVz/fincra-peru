import { Camera, Construction, GraduationCap, HeartPulse, Home, Route, School, ShoppingBag, Store } from 'lucide-react'
import type { TipoLugar } from '@/lib/capas-osm'

export type CapaLugar = Exclude<TipoLugar, 'plaza'>
export type Capa = 'propiedades' | 'obras' | 'carreteras' | CapaLugar

export const CAPAS: { id: Capa; t: string; color: string; I: typeof Home; inicial: boolean }[] = [
  { id: 'propiedades', t: 'Propiedades', color: '#1D3A9E', I: Home, inicial: true },
  { id: 'obras', t: 'Obras públicas', color: '#B45309', I: Construction, inicial: true },
  { id: 'centro_comercial', t: 'Centros comerciales', color: '#A21CAF', I: ShoppingBag, inicial: true },
  { id: 'salud', t: 'Salud', color: '#C81E3A', I: HeartPulse, inicial: true },
  { id: 'universidad', t: 'Universidades e institutos', color: '#1F9D61', I: GraduationCap, inicial: true },
  { id: 'colegio', t: 'Colegios', color: '#0F766E', I: School, inicial: false },
  { id: 'comercio', t: 'Mercados y tiendas', color: '#C2410C', I: Store, inicial: false },
  { id: 'turismo', t: 'Turismo', color: '#0369A1', I: Camera, inicial: true },
  { id: 'carreteras', t: 'Carreteras', color: '#0E1A3D', I: Route, inicial: true },
]
export const CAPAS_LUGAR: CapaLugar[] = ['colegio', 'comercio', 'turismo', 'universidad', 'salud', 'centro_comercial']
export const capa = (id: Capa) => CAPAS.find((c) => c.id === id)!

// Dibujos de los puntos (los mismos íconos de lucide que se ven en el panel)
const DIBUJOS: Record<Capa, string> = {
  propiedades: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  carreteras: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  obras: '<rect x="2" y="6" width="20" height="8" rx="1"/><path d="M17 14v7M7 14v7M17 3v3M7 3v3M10 14 2.3 6.3M14 6l7.7 7.7M8 6l8 8"/>',
  centro_comercial: '<path d="M16 10a4 4 0 0 1-8 0M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  salud: '<path d="M12 4v16M4 12h16" stroke-width="5"/>',
  universidad: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  colegio: '<path d="M14 22v-4a2 2 0 1 0-4 0v4M18 10l3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10M18 5v17M4 6l7.106-3.553a2 2 0 0 1 1.788 0L20 6M6 5v17"/><circle cx="12" cy="9" r="2"/>',
  comercio: '<path d="M2 7l4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7"/>',
  turismo: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
}

// Círculo de color con el ícono en blanco
export function svgCapa(id: Capa): string {
  const forma = id === 'obras' ? '<rect x="3" y="3" width="42" height="42" rx="10"' : '<circle cx="24" cy="24" r="21"'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">${forma} fill="${capa(id).color}" stroke="#fff" stroke-width="3"/><g transform="translate(12.5 12.5) scale(.96)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${DIBUJOS[id]}</g></svg>`
}

// El mismo ícono, listo para el mapa (se ve nítido en pantallas de celular)
export function imagenCapa(id: CapaLugar | 'obras'): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const img = new Image(48, 48)
    img.onload = () => ok(img)
    img.onerror = mal
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCapa(id))}`
  })
}
