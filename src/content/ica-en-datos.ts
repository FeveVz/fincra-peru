// «Ica en datos» de la portada. Regla: SOLO dato oficial con fuente, fecha y enlace.
// Un dato sin `valor` no se muestra; si ninguno tiene valor, la sección no aparece.
export type DatoIca = { t: string; f: string; valor?: string; fecha?: string; url?: string }

export const ICA_EN_DATOS: DatoIca[] = [
  { t: 'turistas al año', f: 'MINCETUR' },
  { t: 'obras públicas en marcha', f: 'MEF · Invierte.pe' },
  { t: 'universidades licenciadas', f: 'SUNEDU' },
  { t: 'agroexportación anual', f: 'BCRP' },
]
