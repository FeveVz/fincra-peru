// Copia el «worker» de MapLibre a /public para que el mapa lo cargue desde nuestro dominio.
// Sin esto, el empaquetador mueve el archivo y el mapa sale en blanco («Worker failed to load»).
import { copyFileSync, mkdirSync } from 'node:fs'
mkdirSync('public/maplibre', { recursive: true })
copyFileSync('node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs', 'public/maplibre/maplibre-gl-worker.js')
console.log('MapLibre worker copiado a public/maplibre/')
