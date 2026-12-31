// Datos para Google y los asistentes de IA. Se escapa «<» para que ningún texto cargado
// en el panel pueda cerrar la etiqueta y romper la página.
export function JsonLd({ datos }: { datos: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, '\\u003c') }} />
}
