// Mientras la web se termina, Google NO debe indexarla. Variable de Vercel INDEXAR (Production) y volver a desplegar:
//   sin valor  → nada se indexa
//   guias      → solo /guias se abre a Google; propiedades, zonas y portada siguen cerradas
//   si         → toda la web
export const INDEXAR = process.env.INDEXAR === 'si'
export const INDEXAR_GUIAS = INDEXAR || process.env.INDEXAR === 'guias'

// Las propiedades de muestra nunca van a Google
export const esDemo = (slug: string) => slug.startsWith('demo-')
