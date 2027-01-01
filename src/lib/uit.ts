// UIT vigente: se cambia aquí cada enero y se actualizan la calculadora y las guías.
// 2027: S/ 5,700, D.S. 325-2026-EF (El Peruano, 30 dic. 2026)
export const UIT_ANIO = 2027
export const UIT_VIGENTE = 5700

export const soles = (n: number) => `S/\u00a0${n.toLocaleString('en-US')}`
