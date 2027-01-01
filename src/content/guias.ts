// Guías que responden preguntas reales con fuente y fecha.
// Regla: nada de cifras sin fuente oficial; revisar cada guía cuando cambie la norma o la UIT.

import { UIT_ANIO, UIT_VIGENTE, soles } from '@/lib/uit'

export type Enlace = { t: string; href: string }
export type Bloque = { h2: string; p?: string[]; lista?: string[]; enlace?: Enlace }
export type Guia = {
  slug: string
  para: 'vender' | 'comprar' | 'ambos'
  kicker: string
  titulo: string
  descripcion: string
  revisada: string // AAAA-MM-DD
  bloques: Bloque[]
  preguntas: { q: string; a: string }[]
  fuentes: { t: string; url: string }[]
  aviso?: string
  calculadora?: boolean
}

const LIBRE = UIT_VIGENTE * 10 // lo que no paga alcabala

export const GUIAS: Guia[] = [
  {
    slug: 'como-vender-un-terreno-o-casa-en-ica',
    para: 'vender',
    kicker: 'Vender',
    titulo: 'Cómo vender un terreno o una casa en Ica: pasos, papeles y costos',
    descripcion: 'El proceso completo para vender una propiedad en Ica: documentos, precio, minuta, escritura pública, impuesto e inscripción en SUNARP.',
    revisada: '2026-12-31',
    bloques: [
      {
        h2: 'El proceso en resumen',
        p: ['Una venta pasa por seis momentos: reunir los documentos, definir el precio, publicar, firmar la minuta, firmar la escritura pública en una notaría e inscribir la compraventa en SUNARP.', 'En 2025 se inscribieron 11,746 compras de predios en el departamento de Ica, según SUNARP.'],
      },
      {
        h2: '1. Reunir los documentos',
        p: ['La partida de SUNARP muestra quién es el dueño y si hay cargas. La municipalidad entrega la hoja de resumen (HR), el predio urbano (PU) y la constancia de no adeudo.'],
        enlace: { t: 'Ver la lista de documentos para vender', href: '/guias/documentos-para-vender-una-casa-o-terreno' },
      },
      {
        h2: '2. Definir el precio',
        p: ['El precio por m² permite comparar una propiedad con otras del mismo tipo y del mismo distrito. Cambia según la ubicación, los servicios, el frente, el acceso y el estado de los papeles.'],
        enlace: { t: 'Ver el precio por m² en Ica', href: '/ica/precio-m2' },
      },
      {
        h2: '3. Publicar y recibir visitas',
        p: ['Una publicación completa muestra fotos, área, medidas, ubicación, servicios, precio y situación en SUNARP. Son los datos que un comprador pregunta primero.'],
        enlace: { t: 'Publicar gratis en MiPropiedad.pe', href: '/publica' },
      },
      {
        h2: '4. Firmar la minuta',
        p: ['La minuta es el contrato de compraventa. Indica quién vende y quién compra, los datos de la propiedad, el precio y la forma de pago.', `Cuando la operación es de 1 UIT o más (${soles(UIT_VIGENTE)} en ${UIT_ANIO}), el pago se hace por el sistema financiero, por ejemplo con transferencia, depósito o cheque. Aplica también a los pagos en partes.`],
      },
      {
        h2: '5. Pagar el impuesto y firmar la escritura pública',
        p: ['El vendedor paga a SUNAT el 5% de su ganancia, salvo que su caso esté entre los que no pagan. La notaría pide la constancia de pago, o la comunicación de no estar obligado, antes de la escritura pública.'],
        enlace: { t: 'Cuánto se paga a SUNAT y quién no paga', href: '/guias/impuesto-a-la-renta-por-venta-de-inmueble' },
      },
      {
        h2: '6. Inscribir la compraventa en SUNARP',
        p: ['La notaría envía la escritura a SUNARP por internet. El registrador la revisa y puede inscribirla, observarla si falta un requisito o pedir el pago que falte. Con la inscripción, el comprador figura como nuevo dueño en la partida.'],
      },
    ],
    preguntas: [
      { q: '¿Qué es lo primero para vender un terreno?', a: 'Tener a la mano la partida de SUNARP. Ahí se ve quién figura como dueño, el área inscrita y si hay hipotecas o embargos.' },
      { q: '¿Se puede vender un terreno con constancia de posesión?', a: 'Quien tiene solo constancia de posesión no figura como dueño en SUNARP, así que esa venta no se inscribe como transferencia de propiedad. En MiPropiedad.pe estas propiedades llevan el estado «Posesión».' },
      { q: '¿Se puede vender una casa heredada?', a: 'Sí. Primero se inscribe en SUNARP el testamento o la sucesión intestada, para que los herederos figuren como dueños. Después venden ellos.' },
      { q: '¿Se puede vender una casa con hipoteca?', a: 'Sí. La hipoteca figura en la partida y sigue sobre la propiedad hasta que se cancela y se levanta en SUNARP.' },
      { q: '¿Cuánto cuesta publicar en MiPropiedad.pe?', a: 'Publicar es gratis.' },
    ],
    fuentes: [
      { t: 'SUNARP · Pasos para registrar una compraventa', url: 'https://www.gob.pe/institucion/sunarp/noticias/1069405-sunarp-registra-la-compraventa-de-tu-predio-accede-al-credito-y-protege-tu-propiedad' },
      { t: 'El Peruano · Compras inscritas en 2025 por departamento', url: 'https://elperuano.pe/noticia/286834-sunarp-inscripcion-de-compras-en-el-registro-de-predios-del-2025-supero-en-13-las-cifras-del-2024' },
      { t: 'gob.pe · Rentas de segunda categoría (venta de inmuebles)', url: 'https://www.gob.pe/8247-rentas-de-segunda-categoria-venta-de-inmuebles-y-valores-mobiliarios' },
      { t: 'Decreto Legislativo 1529 · Medios de pago', url: 'https://leyes.congreso.gob.pe/Documentos/2021_2026/Decretos/Legislativos/2022/DL-1529.pdf' },
    ],
  },
  {
    slug: 'como-comprar-un-terreno-o-casa-en-ica',
    para: 'comprar',
    kicker: 'Comprar',
    titulo: 'Cómo comprar un terreno o una casa en Ica: pasos y costos',
    descripcion: 'Cómo es la compra de una propiedad en Ica, de la búsqueda a la inscripción en SUNARP, con los documentos y pagos de cada paso.',
    revisada: '2026-12-31',
    bloques: [
      {
        h2: 'El proceso en resumen',
        p: ['Una compra pasa por seis momentos: elegir la zona, ver la propiedad, revisar la partida, firmar la minuta, firmar la escritura pública e inscribir la compra en SUNARP.'],
      },
      {
        h2: '1. Elegir la zona',
        p: ['El departamento de Ica tiene 43 distritos en cinco provincias: Ica, Chincha, Pisco, Nasca y Palpa. El mapa muestra las propiedades junto con universidades, centros de salud, comercio y carreteras.'],
        enlace: { t: 'Abrir el mapa de Ica', href: '/ica/mapa' },
      },
      {
        h2: '2. Comparar propiedades',
        p: ['Entre propiedades del mismo tipo, el precio por m² muestra cuál pide más por cada metro. El área, el frente, los servicios y la situación en SUNARP explican buena parte de la diferencia.'],
        enlace: { t: 'Ver propiedades en Ica', href: '/propiedades' },
      },
      {
        h2: '3. La partida de SUNARP',
        p: ['El certificado literal muestra el historial de la propiedad, el nombre del dueño y las cargas inscritas. Lo puede pedir cualquier persona.'],
        enlace: { t: 'Qué muestra cada documento', href: '/guias/papeles-antes-de-comprar-en-ica' },
      },
      {
        h2: '4. La minuta y el pago',
        p: ['La minuta es el contrato de compraventa: precio, forma de pago, datos de la propiedad y fecha de entrega.', `Cuando la operación es de 1 UIT o más (${soles(UIT_VIGENTE)} en ${UIT_ANIO}), el pago se hace por el sistema financiero, por ejemplo con transferencia, depósito o cheque.`],
      },
      {
        h2: '5. La escritura pública',
        p: ['Comprador y vendedor la firman ante notario. La notaría incluye la minuta, los documentos de la propiedad y los comprobantes de pago de los impuestos.'],
      },
      {
        h2: '6. La inscripción en SUNARP',
        p: ['La notaría presenta la escritura por internet. Cuando el registrador la inscribe, el comprador figura como dueño en la partida.'],
      },
      {
        h2: 'Cuánto se paga además del precio',
        p: [`El comprador paga la alcabala: 3% de lo que pase de ${soles(LIBRE)} en ${UIT_ANIO}. A eso se suman la notaría y los derechos de SUNARP.`],
        enlace: { t: 'Calcular los gastos de la compra', href: '/guias/gastos-de-compraventa-quien-paga' },
      },
    ],
    preguntas: [
      { q: '¿Qué hay que pagar cuando se compra un terreno?', a: `El precio, la alcabala (3% de lo que pase de ${soles(LIBRE)} en ${UIT_ANIO}), la notaría y los derechos de inscripción en SUNARP.` },
      { q: '¿Cómo se sabe quién es el dueño de un terreno?', a: 'El dueño inscrito figura en la partida registral. El certificado literal se pide en SUNARP, en línea o en una oficina.' },
      { q: '¿Cuándo figura el comprador como dueño en SUNARP?', a: 'Cuando el registrador inscribe la compraventa en la partida de la propiedad.' },
      { q: '¿Qué es una propiedad con solo posesión?', a: 'Es la que ofrece una persona que la ocupa, pero que no figura como dueña en SUNARP.' },
    ],
    fuentes: [
      { t: 'SUNARP · Pasos para registrar una compraventa', url: 'https://www.gob.pe/institucion/sunarp/noticias/1069405-sunarp-registra-la-compraventa-de-tu-predio-accede-al-credito-y-protege-tu-propiedad' },
      { t: 'gob.pe · Información de Impuesto de Alcabala', url: 'https://www.gob.pe/115127-informacion-de-impuesto-de-alcabala' },
      { t: 'Decreto Legislativo 1529 · Medios de pago', url: 'https://leyes.congreso.gob.pe/Documentos/2021_2026/Decretos/Legislativos/2022/DL-1529.pdf' },
    ],
  },
  {
    slug: 'documentos-para-vender-una-casa-o-terreno',
    para: 'vender',
    kicker: 'Vender',
    titulo: 'Documentos para vender una casa o un terreno: lista completa',
    descripcion: 'Qué documentos se usan para vender una propiedad en el Perú, dónde se pide cada uno y qué se suma si hay herencia, apoderado o cónyuge.',
    revisada: '2026-12-31',
    bloques: [
      {
        h2: 'En SUNARP',
        lista: [
          'Certificado literal (copia literal) de la partida: dueño, historial y cargas.',
          'Certificado registral inmobiliario (CRI): resume la situación de la propiedad, con sus cargas y trámites pendientes.',
        ],
      },
      {
        h2: 'En la municipalidad',
        lista: [
          'Hoja de resumen (HR) y predio urbano (PU), o predio rústico (PR) si es un terreno agrícola.',
          'Comprobante de pago del impuesto predial o constancia de no adeudo.',
        ],
      },
      {
        h2: 'De las personas que firman',
        lista: [
          'DNI vigente de quien vende y de quien compra.',
          'Si la propiedad es de los dos cónyuges, firman los dos.',
          'Si firma un apoderado, la vigencia de poder que emite SUNARP.',
          'Si vende una empresa, la vigencia de poder de su representante.',
        ],
      },
      {
        h2: 'Para la notaría',
        lista: [
          'Minuta de compraventa.',
          'Comprobantes de pago del precio: transferencia, depósito o cheque.',
          'Constancia de pago del impuesto a la renta (5% de la ganancia), o la comunicación de no estar obligado a pagarlo.',
          'Comprobante de la alcabala, que paga el comprador.',
        ],
        enlace: { t: 'Quién paga y quién no paga el 5%', href: '/guias/impuesto-a-la-renta-por-venta-de-inmueble' },
      },
      {
        h2: 'Si la propiedad es heredada',
        p: ['Se inscribe en SUNARP el testamento o la sucesión intestada. Desde ahí los herederos figuran como dueños en la partida y todos firman la venta.'],
      },
      {
        h2: 'Para publicarla',
        p: ['Con la ubicación, el área, el precio y unas fotos ya se puede empezar. Los demás documentos se completan con el asesor.'],
        enlace: { t: 'Publicar gratis en MiPropiedad.pe', href: '/publica' },
      },
    ],
    preguntas: [
      { q: '¿Qué documentos piden para vender una casa?', a: 'Certificado literal de SUNARP, HR y PU, impuesto predial pagado, DNI de las partes, minuta y el comprobante del impuesto a la renta o la comunicación de no estar obligado.' },
      { q: '¿Qué son HR y PU?', a: 'Son la hoja de resumen y el predio urbano: la declaración del impuesto predial. Los entrega la municipalidad donde está la propiedad.' },
      { q: '¿Cambian los documentos si es un terreno?', a: 'Son casi los mismos. En un terreno agrícola, la municipalidad entrega el formato de predio rústico (PR) en lugar del PU.' },
    ],
    fuentes: [
      { t: 'SUNARP · Pasos para registrar una compraventa', url: 'https://www.gob.pe/institucion/sunarp/noticias/1069405-sunarp-registra-la-compraventa-de-tu-predio-accede-al-credito-y-protege-tu-propiedad' },
      { t: 'SUNAT · Vendo mi casa: declaración y pago', url: 'https://personas.sunat.gob.pe/vendo-mi-casa/declaracion-pago-0' },
    ],
    aviso: 'Cada notaría puede pedir documentos adicionales según el caso.',
  },
  {
    slug: 'impuesto-a-la-renta-por-venta-de-inmueble',
    para: 'vender',
    kicker: 'Impuestos',
    titulo: 'Cuánto se paga a SUNAT por vender una casa o un terreno',
    descripcion: 'El vendedor paga 5% de su ganancia, no del precio. Cómo se calcula, cuándo se paga y en qué casos no se paga.',
    revisada: '2026-12-31',
    bloques: [
      {
        h2: 'Cuánto es',
        p: ['Es el 5% de la ganancia: el precio de venta menos lo que costó la propiedad. El costo se actualiza con un índice que publica el Ministerio de Economía y Finanzas.', 'Ejemplo: si la propiedad se vende en S/ 200,000 y su costo actualizado es S/ 150,000, la ganancia es S/ 50,000 y el impuesto es S/ 2,500.'],
      },
      {
        h2: 'Quién no paga',
        lista: [
          'Quien compró la propiedad antes del 1 de enero de 2004 y tiene el documento que lo sustenta.',
          'Quien vende su casa habitación: es su único inmueble, fue suyo por dos años o más y no se usó solo como negocio, almacén o cochera.',
          'Quien vende al mismo precio que le costó, o a menos.',
        ],
      },
      {
        h2: 'Cuándo y cómo se paga',
        lista: [
          'Cuándo: al mes siguiente de recibir el pago, según el cronograma de SUNAT y el último dígito del RUC.',
          'Pago: Formulario 1662, código de tributo 3021, en línea o en bancos.',
          'Declaración: Formulario Virtual 1665, con Clave SOL.',
          'En la práctica suele pagarse antes, porque la notaría pide la constancia para la escritura pública.',
        ],
      },
      {
        h2: 'Si la propiedad fue heredada o donada',
        p: ['Si se recibió desde el 1 de agosto de 2012, el costo es cero, salvo que se acredite lo que pagó quien la entregó. Si se recibió antes, se usa el valor de autovalúo ajustado.'],
      },
      {
        h2: 'Si se venden varias propiedades',
        p: ['Desde la tercera venta en un mismo año, SUNAT considera el ingreso como renta de negocio (tercera categoría), con otras reglas.'],
      },
    ],
    preguntas: [
      { q: '¿El 5% es sobre el precio o sobre la ganancia?', a: 'Sobre la ganancia: el precio de venta menos el costo actualizado de la propiedad.' },
      { q: 'Si vendo un terreno, ¿también pago a SUNAT?', a: 'Sí, el 5% de la ganancia, salvo que el terreno se haya comprado antes de 2004 o que no haya ganancia.' },
      { q: '¿Quién paga este impuesto, el vendedor o el comprador?', a: 'El vendedor. El comprador paga la alcabala.' },
    ],
    fuentes: [
      { t: 'gob.pe · Rentas de segunda categoría (venta de inmuebles)', url: 'https://www.gob.pe/8247-rentas-de-segunda-categoria-venta-de-inmuebles-y-valores-mobiliarios' },
      { t: 'SUNAT · Guía de venta de inmueble (PDF)', url: 'https://personas.sunat.gob.pe/sites/default/files/archivos/venta%20inmueble.pdf' },
      { t: 'SUNAT · Vendo mi casa: declaración y pago', url: 'https://personas.sunat.gob.pe/vendo-mi-casa/declaracion-pago-0' },
    ],
    aviso: 'Aplica a personas naturales sin negocio.',
  },
  {
    slug: 'gastos-de-compraventa-quien-paga',
    para: 'ambos',
    kicker: 'Costos',
    titulo: 'Gastos de una compraventa: qué paga el comprador y qué el vendedor',
    descripcion: 'Alcabala, notaría, SUNARP e impuesto a la renta: quién paga cada gasto al comprar o vender una propiedad, con calculadora.',
    revisada: '2026-12-31',
    calculadora: true,
    bloques: [
      {
        h2: 'Lo que paga el comprador',
        lista: [
          `Alcabala: 3% de lo que pase de ${soles(LIBRE)} en ${UIT_ANIO}.`,
          'Notaría y SUNARP: por costumbre los paga el comprador, salvo que acuerden otra cosa.',
        ],
        enlace: { t: `Cómo se calcula la alcabala en ${UIT_ANIO}`, href: '/guias/alcabala' },
      },
      {
        h2: 'Lo que paga el vendedor',
        lista: [
          'Impuesto a la renta: 5% de la ganancia, con casos que no pagan.',
          'Impuesto predial pendiente hasta la venta.',
          'Si hay hipoteca, los gastos de cancelarla y levantarla.',
        ],
        enlace: { t: 'Cómo se calcula el 5%', href: '/guias/impuesto-a-la-renta-por-venta-de-inmueble' },
      },
      {
        h2: 'Notaría: cuánto cuesta',
        p: ['No hay una tarifa única. Cambia según la notaría y el precio de la propiedad. La calculadora usa 1.5% como estimado.'],
      },
      {
        h2: 'SUNARP: cuánto cuesta',
        p: ['Son dos pagos: uno fijo por revisar el documento y otro por inscribirlo, que depende del precio. La calculadora usa 0.3% como estimado.'],
      },
    ],
    preguntas: [
      { q: '¿Quién paga la notaría, el comprador o el vendedor?', a: 'Lo que acuerden. Por costumbre la paga el comprador. Si no acordaron nada, el Código Civil divide los gastos del contrato por igual.' },
      { q: '¿Qué impuesto paga el comprador?', a: 'La alcabala.' },
      { q: '¿Qué impuesto paga el vendedor?', a: 'El impuesto a la renta de segunda categoría: 5% de su ganancia.' },
    ],
    fuentes: [
      { t: 'gob.pe · Información de Impuesto de Alcabala', url: 'https://www.gob.pe/115127-informacion-de-impuesto-de-alcabala' },
      { t: 'gob.pe · Rentas de segunda categoría (venta de inmuebles)', url: 'https://www.gob.pe/8247-rentas-de-segunda-categoria-venta-de-inmuebles-y-valores-mobiliarios' },
      { t: 'Código Civil, artículo 1364 · Gastos del contrato', url: 'https://lpderecho.pe/articulo-1364-del-codigo-civil-gastos-y-tributos-del-contrato/' },
      { t: 'SUNARP · Costo registral', url: 'https://www.gob.pe/institucion/sunarp/noticias/1069405-sunarp-registra-la-compraventa-de-tu-predio-accede-al-credito-y-protege-tu-propiedad' },
    ],
  },
  {
    slug: 'papeles-antes-de-comprar-en-ica',
    para: 'comprar',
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
    slug: 'alcabala',
    para: 'comprar',
    kicker: 'Impuestos',
    titulo: `Alcabala en ${UIT_ANIO}: quién la paga, cuánto es y cuándo se paga`,
    descripcion: `El impuesto de alcabala es el 3% de lo que pase de 10 UIT (${soles(LIBRE)} en ${UIT_ANIO}). Lo paga el comprador.`,
    revisada: '2026-12-31',
    bloques: [
      {
        h2: 'Qué es',
        p: ['Es un impuesto municipal que se paga cuando se transfiere la propiedad de un inmueble, por ejemplo al comprar un terreno, una casa o un departamento. Lo paga el comprador.'],
      },
      {
        h2: `Cuánto es en ${UIT_ANIO}`,
        p: [
          `La tasa es 3%. Las primeras 10 UIT no pagan. En ${UIT_ANIO} la UIT es ${soles(UIT_VIGENTE)}, así que los primeros ${soles(LIBRE)} no pagan.`,
          `Ejemplo: por un terreno de S/ 150,000 se paga 3% de ${soles(150000 - LIBRE)} = ${soles(Math.round((150000 - LIBRE) * 0.03))}.`,
        ],
        enlace: { t: 'Calcular con otro precio', href: '/guias/gastos-de-compraventa-quien-paga' },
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
      { q: `¿Cuánto es la alcabala en ${UIT_ANIO}?`, a: `3% de lo que pase de 10 UIT. Con la UIT de ${UIT_ANIO} en ${soles(UIT_VIGENTE)}, los primeros ${soles(LIBRE)} no pagan.` },
      { q: '¿Hasta cuándo se paga la alcabala?', a: 'Hasta el último día hábil del mes siguiente al de la transferencia.' },
    ],
    fuentes: [
      { t: 'gob.pe · Información de Impuesto de Alcabala', url: 'https://www.gob.pe/115127-informacion-de-impuesto-de-alcabala' },
      { t: 'El Peruano · D.S. 325-2026-EF, valor de la UIT 2027', url: 'https://busquedas.elperuano.pe/dispositivo/NL/2587830-4' },
    ],
    aviso: 'La municipalidad calcula el monto final: la base puede ajustarse al autovalúo del predio.',
  },
  {
    slug: 'como-leer-el-precio-por-m2',
    para: 'ambos',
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

// Otras guías para el mismo lector: primero las de su tema, luego el resto
export const relacionadas = (g: Guia) =>
  GUIAS.filter((x) => x.slug !== g.slug)
    .sort((a, b) => Number(b.para === g.para) - Number(a.para === g.para))
    .slice(0, 3)
