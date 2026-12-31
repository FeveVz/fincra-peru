// Los 43 distritos del departamento de Ica, por provincia.
// Hay dos «Pueblo Nuevo»: el de Chincha lleva el nombre de su provincia para no confundirlos.
const PROVINCIAS: Record<string, string[]> = {
  Ica: ['Ica', 'La Tinguiña', 'Los Aquijes', 'Ocucaje', 'Pachacútec', 'Parcona', 'Pueblo Nuevo', 'Salas', 'San José de los Molinos', 'San Juan Bautista', 'Santiago', 'Subtanjalla', 'Tate', 'Yauca del Rosario'],
  Chincha: ['Chincha Alta', 'Alto Larán', 'Chavín', 'Chincha Baja', 'El Carmen', 'Grocio Prado', 'Pueblo Nuevo (Chincha)', 'San Juan de Yanac', 'San Pedro de Huacarpana', 'Sunampe', 'Tambo de Mora'],
  Nasca: ['Nasca', 'Changuillo', 'El Ingenio', 'Marcona', 'Vista Alegre'],
  Palpa: ['Palpa', 'Llipata', 'Río Grande', 'Santa Cruz', 'Tibillo'],
  Pisco: ['Pisco', 'Huáncano', 'Humay', 'Independencia', 'Paracas', 'San Andrés', 'San Clemente', 'Túpac Amaru Inca'],
}

export const DISTRITOS_ICA = Object.values(PROVINCIAS).flat().sort((a, b) => a.localeCompare(b, 'es'))

export function provinciaDe(distrito: string): string {
  return Object.keys(PROVINCIAS).find((p) => PROVINCIAS[p].includes(distrito)) ?? 'Ica'
}

// Centro aproximado (para ubicar propiedades sin coordenadas y ver qué hay cerca).
// Los distritos que no están aquí todavía no tienen el punto comprobado: sin punto
// no se muestra «qué hay cerca» ni se ubica en el mapa una propiedad sin coordenadas.
export const CENTRO_DISTRITO: Record<string, [number, number]> = {
  // [longitud, latitud]
  Ica: [-75.7286, -14.0678],
  Subtanjalla: [-75.7569, -14.0192],
  'La Tinguiña': [-75.7108, -14.0331],
  Parcona: [-75.6986, -14.0464],
  'Los Aquijes': [-75.6914, -14.0975],
  'Pueblo Nuevo': [-75.7000, -14.1300],
  Salas: [-75.7700, -13.9800],
  'San José de los Molinos': [-75.6700, -13.9300],
  'San Juan Bautista': [-75.7400, -14.0100],
  Santiago: [-75.7100, -14.1900],
  Tate: [-75.7100, -14.1500],
  Pachacútec: [-75.6900, -14.1500],
  Ocucaje: [-75.6700, -14.3500],
  'Yauca del Rosario': [-75.5000, -13.8700],
  Paracas: [-76.2500, -13.8300],
  Pisco: [-76.2000, -13.7100],
  'San Andrés': [-76.2200, -13.7300],
  'Túpac Amaru Inca': [-76.1800, -13.7000],
  'Chincha Alta': [-76.1300, -13.4200],
  Sunampe: [-76.1700, -13.4300],
  Nasca: [-74.9400, -14.8300],
  Palpa: [-75.1800, -14.5300],
}

export const CENTRO_ICA: [number, number] = [-75.7286, -14.0678]
