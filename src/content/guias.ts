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
    titulo: 'Los papeles de una propiedad en Ica: qué es cada documento',
    descripcion: 'Qué muestra la partida de SUNARP, el certificado de cargas y los documentos del impuesto predial, y dónde se pide cada uno.',
    revisada: '2026-12-31',
    bloques: [
      {
        h2: 'Copia literal de la partida',
        p: ['Muestra el historial de la propiedad en SUNARP: quién es el dueño inscrito, cómo la adquirió y las transferencias anteriores. También puede incluir el área y los linderos inscritos.', 'Lleva la fecha en que se emitió y muestra lo inscrito hasta ese momento. Se pide en SUNARP, en línea o en una oficina registral.'],
      },
      {
        h2: 'Certificado de cargas',
        p: ['Muestra si la propiedad tiene hipotecas, embargos o demandas anotadas. En SUNARP se pide como certificado de gravamen o como certificado registral inmobiliario (CRI).'],
      },
      {
        h2: 'Documentos del impuesto predial',
        p: ['Los entrega la municipalidad donde está la propiedad:'],
        lista: [
          'Constancia de no adeudo: indica que no hay deuda de impuesto predial.',
          'Hoja de resumen (HR) y predio urbano (PU): la declaración del impuesto predial, con los datos y el valor declarado de la propiedad.',
        ],
      },
      {
        h2: 'Qué significa cada estado en nuestras fichas',
        lista: [
          'Saneado: la propiedad está inscrita en SUNARP a nombre de quien la vende.',
          'En trámite: la inscripción todavía está en proceso.',
          'Posesión: quien la ofrece la ocupa, pero no figura como dueño en SUNARP.',
        ],
      },
    ],
    preguntas: [
      { q: '¿Qué es la partida registral?', a: 'Es el registro de una propiedad en SUNARP. Ahí figuran el dueño inscrito, las transferencias y las cargas anotadas.' },
      { q: '¿Dónde se pide la copia literal?', a: 'En SUNARP, por su servicio en línea o en una oficina registral. Si no se conoce el número de partida, primero se ubica con una búsqueda por dirección o por titular.' },
      { q: '¿Qué significa que una propiedad tenga solo posesión?', a: 'Que quien la ofrece la ocupa, pero no figura como dueño en SUNARP.' },
    ],
    fuentes: [
      { t: 'gob.pe · Solicitar certificado literal de partida a Sunarp', url: 'https://www.gob.pe/360-solicitar-certificado-literal-de-partida-a-sunarp' },
      { t: 'gob.pe · Servicios en línea de Sunarp', url: 'https://www.gob.pe/sunarp-serviciosenlinea' },
    ],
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
    aviso: 'La municipalidad calcula el monto final: la base puede ajustarse al autovalúo del predio.',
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
        h2: 'Cuando hay pocas publicaciones',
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
