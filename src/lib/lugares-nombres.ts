// OpenStreetMap lo llena cualquiera: aquí se decide qué es cada lugar y se descarta lo que no sirve
export type TipoLugar = 'universidad' | 'centro_comercial' | 'comercio' | 'salud' | 'colegio' | 'turismo' | 'plaza'

const ES_CC = /^(centro comercial|c\.? ?c\.? |mega ?plaza|plaza center|.*shopping)/i
// En salud hay baños, consultorios y nombres sueltos («El Carmen»): solo pasa lo que dice qué es
const ES_SALUD = /hospital|cl[ií]nica|policl[ií]nico|centro (de salud|m[eé]dico)|puesto de salud|^(c|p)\.? ?s\.? |essalud|sisol/i
const NO_SALUD = /odontol[oó]gic|laboratorio|consult|principal$/i
// Tiendas que cerraron y siguen en OpenStreetMap
const CERRADAS = /^par[ií]s$/i

export function tipoDe(t: Record<string, string>): TipoLugar | null {
  const n = t.name
  if (!n) return null
  if (t.amenity === 'university' || t.amenity === 'college') return tipoValido(n, 'universidad')
  if (t.amenity === 'hospital' || t.amenity === 'clinic' || /^(hospital|clinic|centre)$/.test(t.healthcare ?? '')) return tipoValido(n, 'salud')
  if (t.amenity === 'school') return tipoValido(n, 'colegio')
  if (t.shop === 'mall') return tipoValido(n, /^mercado/i.test(n) ? 'comercio' : 'centro_comercial')
  if (t.amenity === 'marketplace' || t.shop === 'supermarket' || t.shop === 'department_store') return tipoValido(n, ES_CC.test(n) ? 'centro_comercial' : 'comercio')
  if (t.place === 'square' || t.leisure === 'park') return 'plaza'
  return null
}

export function tipoValido(nombre: string, tipo: TipoLugar): TipoLugar | null {
  if (tipo === 'salud' && (!ES_SALUD.test(nombre) || NO_SALUD.test(nombre))) return null
  if (tipo === 'universidad' && /^colegio/i.test(nombre)) return null
  if (tipo === 'colegio' && /facultad|^cepu/i.test(nombre)) return null
  if (tipo === 'comercio' && CERRADAS.test(nombre)) return null
  return tipo
}
