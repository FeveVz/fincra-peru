// Obras y proyectos públicos del mapa de Ica.
// Reglas:
// 1. Solo lo que dice la fuente, con su fecha y enlace. Nada de «esta zona subirá X %» (Indecopi).
// 2. En la web publicada solo salen las que tienen `aprobada: true` (las aprueba Abraham).
//    En los enlaces de prueba salen todas, con el sello «Por aprobar».
// 3. `coord` es un punto referencial salvo que `exacta` sea true. Sin `coord`, la obra sale solo en la lista.
export type EstadoObra = 'terminada' | 'en_obra' | 'contratada' | 'en_estudio'

export type Obra = {
  id: string
  nombre: string
  lugar: string
  estado: EstadoObra
  avance?: string
  monto: string
  // Día de la fuente (AAAA-MM-DD): el estado es el de ese día, no el de hoy
  fecha: string
  entidad: string
  fuente: string
  url: string
  // Si el monto sale de otra nota
  fuenteMonto?: { t: string; url: string }
  coord?: [number, number]
  exacta?: boolean
  aprobada: boolean
}

export const ESTADO_OBRA: Record<EstadoObra, { t: string; color: string }> = {
  terminada: { t: 'Terminada', color: '#1F9D61' },
  en_obra: { t: 'En obra', color: '#B45309' },
  contratada: { t: 'Contrato firmado', color: '#1D3A9E' },
  en_estudio: { t: 'En estudio', color: '#5B6478' },
}

const ANDINA = 'https://andina.pe/agencia/noticia-'

export const OBRAS_ICA: Obra[] = [
  {
    id: 'quebrada-cansas',
    nombre: 'Protección contra huaicos en la quebrada Cansas',
    lugar: 'Provincia de Ica',
    estado: 'en_obra',
    avance: '55.20 % de avance físico',
    monto: 'Más de S/ 840 millones',
    fecha: '2026-10-04',
    entidad: 'Autoridad Nacional de Infraestructura (ANIN)',
    fuente: 'Agencia Andina',
    url: `${ANDINA}el-nino-anin-acelera-ica-prevencion-quebrada-cansas-trabajos-las-24-horas-1094563.aspx`,
    coord: [-75.67, -14.02],
    aprobada: false,
  },
  {
    id: 'centro-salud-parcona',
    nombre: 'Nuevo Centro de Salud Parcona',
    lugar: 'Parcona, Ica',
    estado: 'en_obra',
    avance: 'En equipamiento; la entrega se anunció para 2026',
    monto: 'Más de S/ 56 millones',
    fecha: '2026-12-01',
    entidad: 'Ministerio de Salud (Pronis)',
    fuente: 'Agencia Andina',
    url: `${ANDINA}pronis-preve-entregar-14-hospitales-y-centros-salud-durante-2027-diversas-regiones-1101997.aspx`,
    fuenteMonto: { t: 'Monto: Agencia Andina, 4 ago 2025', url: `${ANDINA}ica-mas-s56-millones-avanza-construccion-nuevo-centro-salud-parcona-1039774.aspx` },
    coord: [-75.69933, -14.04993],
    aprobada: false,
  },
  {
    id: 'taryc-la-tinguina',
    nombre: 'Planta de tratamiento de aguas residuales de La Tinguiña',
    lugar: 'La Tinguiña, Ica',
    estado: 'terminada',
    avance: 'Primera etapa inaugurada',
    monto: 'S/ 18 millones',
    fecha: '2026-12-20',
    entidad: 'Municipalidad, con inversión privada (Sunfruits)',
    fuente: 'Agencia Andina',
    url: `${ANDINA}ica-vivienda-entrega-obras-agua-y-saneamiento-para-mas-68-mil-habitantes-1104475.aspx`,
    coord: [-75.7108, -14.0331],
    aprobada: false,
  },
  {
    id: 'pozo-los-aquijes',
    nombre: 'Pozo y reservorio de agua potable en Los Aquijes',
    lugar: 'Los Aquijes, Ica',
    estado: 'terminada',
    avance: 'Inaugurado; el agua pasaría de unas 3 a 8 horas al día',
    monto: 'S/ 5.23 millones',
    fecha: '2026-12-20',
    entidad: 'Emapica, con apoyo del OTASS',
    fuente: 'Agencia Andina',
    url: `${ANDINA}ica-vivienda-entrega-obras-agua-y-saneamiento-para-mas-68-mil-habitantes-1104475.aspx`,
    coord: [-75.6914, -14.0975],
    aprobada: false,
  },
  {
    id: 'chinchaysuyo',
    nombre: 'Paso a desnivel Chinchaysuyo, Panamericana Sur',
    lugar: 'Chincha',
    estado: 'en_obra',
    avance: 'En ejecución desde diciembre de 2025',
    monto: 'S/ 33.1 millones',
    fecha: '2026-01-08',
    entidad: 'Ministerio de Transportes y Comunicaciones (MTC)',
    fuente: 'Agencia Andina',
    url: `${ANDINA}mtc-impulsa-infraestructura-estrategica-portuaria-aeroportuaria-y-vial-ica-1058618.aspx`,
    coord: [-76.1345, -13.4295],
    aprobada: false,
  },
  {
    id: 'ptar-chincha',
    nombre: 'Planta de tratamiento de aguas residuales de Chincha',
    lugar: 'Siete distritos de Chincha',
    estado: 'contratada',
    avance: 'Hasta 4 años de construcción',
    monto: 'US$ 250 millones (diseño, obra, operación y mantenimiento)',
    fecha: '2025-07-17',
    entidad: 'ProInversión y Ministerio de Vivienda',
    fuente: 'Agencia Andina',
    url: `${ANDINA}planta-tratamiento-aguas-residuales-chincha-se-terminara-construir-4-anos-1037624.aspx`,
    coord: [-76.155, -13.445],
    aprobada: false,
  },
  {
    id: 'agua-chincha',
    nombre: 'Ampliación del agua potable en siete distritos de Chincha',
    lugar: 'Chincha',
    estado: 'en_estudio',
    avance: 'Priorizado; falta definir el financiamiento',
    monto: 'Más de S/ 520 millones',
    fecha: '2026-06-01',
    entidad: 'OTASS, Gobierno Regional y Semapach',
    fuente: 'Agencia Andina',
    url: `${ANDINA}ica-priorizan-mas-s-650-millones-proyectos-agua-potable-y-saneamiento-1077584.aspx`,
    coord: [-76.12, -13.41],
    aprobada: false,
  },
  {
    id: 'puerto-paracas',
    nombre: 'Modernización del puerto General San Martín',
    lugar: 'Paracas, Pisco',
    estado: 'en_obra',
    avance: 'Plan de inversiones de la concesión en marcha',
    monto: 'US$ 249.1 millones',
    fecha: '2026-01-08',
    entidad: 'Ministerio de Transportes y Comunicaciones (MTC)',
    fuente: 'Agencia Andina',
    url: `${ANDINA}mtc-impulsa-infraestructura-estrategica-portuaria-aeroportuaria-y-vial-ica-1058618.aspx`,
    coord: [-76.292, -13.8],
    aprobada: false,
  },
  {
    id: 'puerto-marcona',
    nombre: 'Nuevo puerto de San Juan de Marcona',
    lugar: 'Marcona, Nasca',
    estado: 'contratada',
    avance: 'Contrato firmado; se hará en cuatro etapas',
    monto: 'US$ 405 millones',
    fecha: '2026-03-31',
    entidad: 'ProInversión',
    fuente: 'Agencia Andina',
    url: `${ANDINA}invertiran-mas-400-millones-el-nuevo-terminal-portuario-san-juan-marcona-1069248.aspx`,
    coord: [-75.172, -15.358],
    aprobada: false,
  },
  {
    id: 'hospital-marcona',
    nombre: 'Hospital María Reiche de EsSalud',
    lugar: 'Marcona, Nasca',
    estado: 'en_obra',
    avance: '19 % de avance en octubre de 2025',
    monto: 'S/ 178.4 millones',
    fecha: '2025-10-20',
    entidad: 'EsSalud',
    fuente: 'Agencia Andina',
    url: `${ANDINA}essalud-nuevos-hospitales-puno-cajamarca-e-ica-beneficiara-a-mas-500000-peruanos-1048953.aspx`,
    coord: [-75.16644, -15.3664],
    aprobada: false,
  },
  {
    id: 'pozo-taruga',
    nombre: 'Pozo de agua Taruga',
    lugar: 'Vista Alegre, Nasca',
    estado: 'en_estudio',
    avance: 'Priorizado, sin obra todavía',
    monto: 'Más de S/ 10 millones',
    fecha: '2026-06-01',
    entidad: 'OTASS',
    fuente: 'Agencia Andina',
    url: `${ANDINA}ica-priorizan-mas-s-650-millones-proyectos-agua-potable-y-saneamiento-1077584.aspx`,
    aprobada: false,
  },
  {
    id: 'tren-lima-ica',
    nombre: 'Tren Lima – Ica',
    lugar: 'De Lima a Ica',
    estado: 'en_estudio',
    avance: 'En cartera, sin adjudicar; previsto para 2029-2030',
    monto: 'US$ 6,542 millones',
    fecha: '2026-04-01',
    entidad: 'MTC y ProInversión',
    fuente: 'ProInversión, cartera de proyectos 2026',
    url: 'https://www.investinperu.pe/wp-content/uploads/0224/11/01.04.2026-cartera-app-y-pa_web.pdf',
    aprobada: false,
  },
]

// Publicada: solo las aprobadas. Enlace de prueba o computadora local: todas
export const obrasVisibles = () => (process.env.VERCEL_ENV === 'production' ? OBRAS_ICA.filter((o) => o.aprobada) : OBRAS_ICA)
