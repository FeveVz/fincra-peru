export const TERMINOS_FECHA = '31 de diciembre de 2026'

export const TERMINOS: { id: string; h2: string; p?: string[]; lista?: string[] }[] = [
  {
    id: 'servicio',
    h2: '1. Qué es MiPropiedad.pe',
    p: [
      'MiPropiedad.pe es una web para publicar, buscar y comparar propiedades en venta o alquiler en el departamento de Ica. Mostramos la información de cada propiedad y ponemos en contacto a los interesados con un asesor.',
      'Ver propiedades, compararlas y consultar por ellas es gratis. Al usar la web aceptas estos términos.',
    ],
  },
  {
    id: 'publicar',
    h2: '2. Publicar una propiedad',
    p: ['Publicar es gratis y no pedimos exclusividad. Para publicar:'],
    lista: [
      'Debes ser dueño de la propiedad o tener autorización del dueño. Si hay varios dueños, todos deben estar de acuerdo.',
      'Los datos, fotos y papeles que entregas deben ser verdaderos y actuales, incluidas las hipotecas u otras cargas.',
      'Nos autorizas a mostrar las fotos, el precio, la ubicación y los datos de la propiedad en la web y en nuestra publicidad.',
      'Debes avisarnos si la vendes, la alquilas, cambias el precio o ya no quieres ofrecerla.',
      'Revisamos cada propiedad antes de publicarla. Podemos no publicarla o retirarla si faltan datos, hay dudas sobre los papeles o la información no es correcta.',
    ],
  },
  {
    id: 'condiciones',
    h2: '3. Condiciones por venta o alquiler',
    lista: [
      'Puede haber una comisión cuando la propiedad se vende o se alquila a una persona presentada por MiPropiedad.pe o por uno de sus corredores aliados.',
      'El monto y la forma de pago se acuerdan por escrito contigo antes de publicar. Sin ese acuerdo no publicamos la propiedad ni cobramos comisión.',
      'Si vendes o alquilas por tu cuenta a alguien que no presentamos nosotros ni un corredor aliado, no pagas comisión.',
      'Los corredores y las inmobiliarias acuerdan sus condiciones con nosotros, también por escrito y antes de publicar.',
    ],
  },
  {
    id: 'informacion',
    h2: '4. La información de las propiedades',
    lista: [
      'Los datos legales los declara el dueño, salvo que la ficha indique que ya revisamos los papeles. El Trust Score aparece solo en esas propiedades.',
      'Esa revisión corresponde a la fecha indicada y no reemplaza un estudio de títulos. Antes de firmar o pagar, pide el certificado registral en SUNARP y consulta con un abogado.',
      'El precio y la disponibilidad pueden cambiar. Confírmalos con el asesor.',
      'Las calculadoras, los precios por m², los mapas y los datos de la zona son referenciales. No son una tasación ni una promesa de ganancia.',
    ],
  },
  {
    id: 'pagos',
    h2: '5. Pagos y separaciones',
    p: ['En esta web no se paga ni se separa ninguna propiedad. Cualquier pago se hace con un documento firmado, después de verificar quién es el dueño.'],
  },
  {
    id: 'datos',
    h2: '6. Tus datos',
    p: ['Usamos los datos que dejas en los formularios para atender tu consulta, coordinar la publicación o enviarte las alertas que pidas. Si consultas por una propiedad, podemos compartirlos con el asesor, el corredor o el vendedor que la atiende.'],
  },
  {
    id: 'uso',
    h2: '7. Uso de la web',
    p: ['No está permitido publicar información falsa, usar los datos de contacto para otros fines ni copiar las fotos y fichas sin autorización.'],
  },
  {
    id: 'cambios',
    h2: '8. Cambios en estos términos',
    p: ['Si cambiamos estos términos, publicaremos aquí la nueva versión con su fecha. Los acuerdos ya firmados mantienen sus condiciones.'],
  },
]
