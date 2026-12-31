// Con menos publicaciones del mismo tipo en el distrito, el promedio engaña: no se pinta
export const MINIMO_M2 = 5

export const TRAMOS_M2 = [
  { t: 'Más bajo', fondo: '#DCE6FF', letra: '#0E1A3D' },
  { t: 'Medio', fondo: '#7F9BEB', letra: '#0E1A3D' },
  { t: 'Más alto', fondo: '#1D3A9E', letra: '#FFFFFF' },
]

// Tercio en el que cae un precio, comparado con los demás distritos que sí tienen datos
export function tramoM2(prom: number, todos: number[]): number {
  if (todos.length < 2) return 1
  const min = Math.min(...todos), max = Math.max(...todos)
  if (max === min) return 1
  return Math.min(2, Math.floor(((prom - min) / (max - min)) * 3))
}
