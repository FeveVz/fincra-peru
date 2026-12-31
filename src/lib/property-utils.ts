export function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatPriceDetailed(price: number): string {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
}

export function formatArea(area: number): string {
  return `${area.toLocaleString('es-PE')} m²`
}

export function formatPricePerM2(precioM2: number): string {
  return `S/ ${Math.round(precioM2).toLocaleString('es-PE')}/m²`
}

export function getPropertyTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    terreno: 'Terreno',
    casa: 'Casa',
    departamento: 'Departamento',
    local_comercial: 'Local Comercial',
    oficina: 'Oficina',
  }
  return labels[type] || type
}

// '2026-12-30' → '30 dic 2026' (sin pasar por Date: así no se corre un día por la hora de Lima)
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic']
export function fechaCorta(dia: string): string {
  const [a, m, d] = dia.slice(0, 10).split('-').map(Number)
  return `${d} ${MESES[m - 1]} ${a}`
}

export function getTrustLevel(score: number): {
  label: string
  color: string
  bgColor: string
  description: string
} {
  if (score >= 85) {
    return {
      label: 'Excelente',
      color: 'text-emerald-700',
      bgColor: 'bg-emerald-50',
      description: 'Papeles en orden según los datos de esta ficha.',
    }
  } else if (score >= 70) {
    return {
      label: 'Bueno',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Papeles en orden, con algunos datos por confirmar.',
    }
  } else if (score >= 50) {
    return {
      label: 'Moderado',
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      description: 'Trámite legal en curso. Falta confirmar datos.',
    }
  } else {
    return {
      label: 'Bajo',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Papeles incompletos. Consulta con un abogado antes de decidir.',
    }
  }
}

export function getStatusLegalColor(status: string): {
  label: string
  color: string
  bgColor: string
} {
  switch (status) {
    case 'Saneado':
      return { label: 'Saneado', color: 'text-emerald-700', bgColor: 'bg-emerald-100' }
    case 'En Trámite':
      return { label: 'En Trámite', color: 'text-amber-700', bgColor: 'bg-amber-100' }
    case 'Posesión':
      return { label: 'Posesión', color: 'text-red-700', bgColor: 'bg-red-100' }
    default:
      return { label: status, color: 'text-gray-700', bgColor: 'bg-gray-100' }
  }
}

export function parseJSON<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T
  } catch {
    return fallback
  }
}

export const UIT_VIGENTE = 5500 // UIT 2026 Perú

export function calculateClosingCosts(price: number): {
  precio: number
  alcabala: number
  gastosNotariales: number
  gastosRegistrales: number
  total: number
} {
  // Alcabala: 3% del precio de venta (la base no puede ser menor al autoavalúo).
  // Las primeras 10 UIT están inafectas. UIT 2026 = S/ 5 500 (D.S. 301-2025-EF).
  // La primera venta de una constructora está inafecta, salvo la parte del terreno (se avisa en la calculadora).
  const alcabalaBase = price - (10 * UIT_VIGENTE)
  const alcabala = alcabalaBase > 0 ? alcabalaBase * 0.03 : 0

  // Gastos notariales: ~1.5% del precio (varía)
  const gastosNotariales = price * 0.015

  // Gastos registrales: ~0.3% del precio
  const gastosRegistrales = price * 0.003

  const total = price + alcabala + gastosNotariales + gastosRegistrales

  return {
    precio: price,
    alcabala: Math.round(alcabala),
    gastosNotariales: Math.round(gastosNotariales),
    gastosRegistrales: Math.round(gastosRegistrales),
    total: Math.round(total),
  }
}

// Estado comercial: disponible | separada | vendida
export function getEstadoComercial(estado?: string | null): {
  valor: 'disponible' | 'separada' | 'vendida'
  label: string
  clase: string
} {
  if (estado === 'vendida') return { valor: 'vendida', label: 'Vendida', clase: 'bg-noche text-white' }
  if (estado === 'separada') return { valor: 'separada', label: 'Separada', clase: 'bg-luz text-noche' }
  return { valor: 'disponible', label: 'Disponible', clase: 'bg-verificado text-white' }
}

// Texto → dirección web: «La Tinguiña» → «la-tinguina»
export function aSlug(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

const NOMBRE_SERVICIO: Record<string, string> = { agua: 'Agua', luz: 'Luz', desague: 'Desagüe', internet: 'Internet' }
export const nombreServicio = (k: string) => NOMBRE_SERVICIO[k] ?? k
export const servicioDisponible = (v: string) => v !== 'No disponible' && v !== 'Sin cobertura'
