// «Ica en datos» de la portada. Regla: SOLO dato oficial con fuente, fecha y enlace.
// Un dato sin `valor` no se muestra; si ninguno tiene valor, la sección no aparece.
export type DatoIca = { t: string; f: string; valor?: string; fecha?: string; url?: string }

export const ICA_EN_DATOS: DatoIca[] = [
  {
    valor: '1.8 millones',
    t: 'llegadas a hospedajes de Ica en 2025',
    f: 'MINCETUR, Reporte Regional de Turismo Ica 2025',
    fecha: 'cifras del año 2025',
    url: 'https://cdn.www.gob.pe/uploads/document/file/7909727/6659083-reporte-regional-de-turismo-ica-ano-2025.pdf',
  },
  {
    valor: 'US$ 2,571 millones',
    t: 'de agroexportación en 2025, máximo histórico',
    f: 'MINCETUR, Reporte de Comercio Regional Ica 2025',
    fecha: 'publicado 5 ago. 2026',
    url: 'https://cdn.www.gob.pe/uploads/document/file/10409533/8449437-rcr-ica-anual-2025.pdf',
  },
  {
    valor: 'S/ 1,832 millones',
    t: 'de inversión pública ejecutada en 2025 (cifra preliminar)',
    f: 'BCRP con datos del MEF, Síntesis económica de Ica dic. 2025',
    fecha: 'publicado feb. 2026',
    url: 'https://www.bcrp.gob.pe/docs/Sucursales/Huancayo/2025/presentacion-ica-12-2025.pdf',
  },
  // Universidades licenciadas (SUNEDU): sin publicar hasta tener la lista oficial de SUNEDU con fecha
  { t: 'universidades licenciadas', f: 'SUNEDU' },
]
