// Guías que responden preguntas reales con fuente y fecha.
// Regla: nada de cifras sin fuente oficial; revisar cada guía cuando cambie la norma o la UIT.

export type Bloque = { h2: string; p?: string[]; lista?: string[] }
export type Guia = {
  slug: string
  kicker: string
  titulo: string
  descripcion: string
  revisada: string // AAAA-MM-DD
  bloques: Bloque[]
  preguntas: { q: string; a: string }[]
  fuentes: { t: string; url: string }[]
  aviso?: string
}

const UIT_2026 = 5500

export const GUIAS: Guia[] = [
  {
    slug: 'papeles-antes-de-comprar-en-ica',
    kicker: 'Papeles',
    titulo: 'Qué papeles revisar antes de separar un terreno o una casa en Ica',
    descripcion: 'Los documentos que debes ver antes de dar una separación: partida en SUNARP, cargas y deudas del predio en la municipalidad.',
    revisada: '2026-12-29',
    bloques: [
      {
        h2: 'Antes de pagar una separación',
        p: ['Una separación es dinero que entregas antes de firmar. Antes de darla, confirma tres cosas: que el predio está inscrito, que quien te vende es el dueño inscrito y que no tiene cargas ni deudas.'],
      },
      {
        h2: '1. La partida en SUNARP (copia literal)',
        p: ['La copia literal muestra el historial de la partida registral: quién es el dueño, cómo lo compró y las transferencias anteriores. Se pide en SUNARP, en línea o en una oficina registral.'],
        lista: [
          'El nombre del dueño inscrito debe coincidir con el DNI de quien te vende.',
          'El área y los linderos deben coincidir con lo que te muestran en el terreno.',
          'Pide una copia reciente: no muestra lo que pasó después de la fecha en que se emitió.',
        ],
      },
      {
        h2: '2. Las cargas: certificado de gravamen o certificado registral inmobiliario (CRI)',
        p: ['Te dicen si hoy el predio tiene hipotecas, embargos o demandas anotadas. Una carga no siempre impide la compra, pero tiene que quedar resuelta antes de firmar o por escrito en el contrato.'],
      },
      {
        h2: '3. Las deudas en la municipalidad',
        p: ['Pide al vendedor la constancia de que no debe impuesto predial y la declaración jurada del predial (HR y PU) del año. Así confirmas que el predio está declarado y al día.'],
      },
      {
        h2: 'Si solo tiene posesión',
        p: ['Un predio con «solo posesión» no tiene título inscrito a nombre de quien vende. Comprarlo es más riesgoso: antes de pagar, consulta con un abogado cómo se formalizará y quién asume ese trámite.'],
      },
    ],
    preguntas: [
      { q: '¿Qué papeles debo pedir antes de comprar un terreno en Ica?', a: 'La copia literal de la partida en SUNARP, el certificado de gravamen o el certificado registral inmobiliario (CRI) para ver cargas, y la constancia de no adeudo del impuesto predial de la municipalidad.' },
      { q: '¿Dónde se pide la copia literal?', a: 'En SUNARP, por su servicio en línea o en una oficina registral. Si no sabes el número de partida, primero se ubica con una búsqueda por dirección o por titular.' },
      { q: '¿Es seguro comprar un terreno que solo tiene posesión?', a: 'Es más riesgoso que uno inscrito, porque quien vende no figura como dueño en SUNARP. Antes de pagar, consulta con un abogado cómo se formalizará.' },
    ],
    fuentes: [
      { t: 'gob.pe · Solicitar certificado literal de partida a Sunarp', url: 'https://www.gob.pe/360-solicitar-certificado-literal-de-partida-a-sunarp' },
      { t: 'gob.pe · Servicios en línea de Sunarp', url: 'https://www.gob.pe/sunarp-serviciosenlinea' },
    ],
    aviso: 'Esta guía es informativa y no reemplaza la revisión de un abogado o un notario.',
  },
  {
    slug: 'alcabala-2026',
    kicker: 'Costos',
    titulo: 'Alcabala en 2026: quién la paga, cuánto es y cuándo se paga',
    descripcion: `El impuesto de alcabala es el 3% de lo que pase de 10 UIT (S/ ${(UIT_2026 * 10).toLocaleString('es-PE')} en 2026). Lo paga el comprador.`,
    revisada: '2026-12-29',
    bloques: [
      {
        h2: 'Qué es',
        p: ['Es un impuesto municipal que se paga cuando se transfiere la propiedad de un inmueble, por ejemplo al comprar un terreno, una casa o un departamento. Lo paga el comprador.'],
      },
      {
        h2: 'Cuánto es en 2026',
        p: [
          `La tasa es 3%. Las primeras 10 UIT no pagan. En 2026 la UIT es S/ ${UIT_2026.toLocaleString('es-PE')}, así que los primeros S/ ${(UIT_2026 * 10).toLocaleString('es-PE')} no pagan.`,
          `Ejemplo: si compras un terreno en S/ 150,000, pagas 3% de S/ ${(150000 - UIT_2026 * 10).toLocaleString('es-PE')} = S/ ${((150000 - UIT_2026 * 10) * 0.03).toLocaleString('es-PE')}.`,
        ],
      },
      {
        h2: 'Cuándo se paga',
        p: ['Hasta el último día hábil del mes siguiente al de la transferencia. Se paga en la municipalidad que corresponde al predio.'],
      },
      {
        h2: 'Cuándo no se paga',
        lista: [
          'Si el precio no pasa de 10 UIT.',
          'En la primera venta de un inmueble que hace la constructora, salvo por la parte que corresponde al terreno.',
        ],
      },
    ],
    preguntas: [
      { q: '¿Quién paga la alcabala, el comprador o el vendedor?', a: 'El comprador.' },
      { q: '¿Cuánto es la alcabala en 2026?', a: `3% de lo que pase de 10 UIT. Con la UIT de 2026 en S/ ${UIT_2026.toLocaleString('es-PE')}, los primeros S/ ${(UIT_2026 * 10).toLocaleString('es-PE')} no pagan.` },
      { q: '¿Hasta cuándo se paga la alcabala?', a: 'Hasta el último día hábil del mes siguiente al de la transferencia.' },
    ],
    fuentes: [
      { t: 'gob.pe · Información de Impuesto de Alcabala', url: 'https://www.gob.pe/115127-informacion-de-impuesto-de-alcabala' },
      { t: 'El Peruano · D.S. 301-2025-EF, valor de la UIT 2026', url: 'https://busquedas.elperuano.pe/dispositivo/NL/2469116-1' },
    ],
    aviso: 'Confirma el monto final en la municipalidad: la base puede ajustarse al autovalúo del predio.',
  },
  {
    slug: 'como-leer-el-precio-por-m2',
    kicker: 'Método',
    titulo: 'Cómo calculamos el precio por m² en Ica',
    descripcion: 'De dónde sale el precio por m² que ves en MiPropiedad.pe, qué incluye y qué no.',
    revisada: '2026-12-29',
    bloques: [
      {
        h2: 'De dónde sale',
        p: ['Es el precio que pide el vendedor dividido entre el área total del predio, en las propiedades publicadas en MiPropiedad.pe en venta. No es el precio final de venta.'],
      },
      {
        h2: 'Qué no mezclamos',
        lista: [
          'Tipos: un terreno y un departamento no se comparan por m². Cada tipo tiene su propio promedio.',
          'Venta y alquiler: los alquileres se muestran como monto al mes, no por m².',
          'Fechas: cada cifra lleva la fecha del día en que se calculó.',
        ],
      },
      {
        h2: 'Cuándo tomarlo con cuidado',
        p: ['Con pocas publicaciones en una zona, el promedio puede moverse mucho con una sola propiedad. Por eso mostramos cuántas publicaciones hay detrás de cada cifra.'],
      },
    ],
    preguntas: [
      { q: '¿El precio por m² de MiPropiedad.pe es el precio de venta final?', a: 'No. Es el precio que pide el vendedor en las publicaciones, dividido entre el área total.' },
      { q: '¿Por qué no hay un solo precio por m² por distrito?', a: 'Porque un terreno y un departamento no se comparan por m². Cada tipo de propiedad tiene su promedio.' },
    ],
    fuentes: [],
  },
]

export const guiaPorSlug = (s: string) => GUIAS.find((g) => g.slug === s) ?? null
