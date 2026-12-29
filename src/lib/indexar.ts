// Mientras la web se termina, Google NO debe indexarla.
// Para abrirla a Google: variable de Vercel INDEXAR=si (Production) y volver a desplegar.
export const INDEXAR = process.env.INDEXAR === 'si'

// Las propiedades de muestra nunca van a Google
export const esDemo = (slug: string) => slug.startsWith('demo-')
