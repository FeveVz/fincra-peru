'use client'

import { useEffect, useState } from 'react'
import { LinkMaps } from './link-maps'
import type { Property } from '@/stores/property-store'
import { DISTRITOS_ICA, provinciaDe } from '@/lib/ica-geo'
import { aSlug } from '@/lib/property-utils'
import { videoEmbed } from '@/lib/video'
import { PhotoUploader } from './photo-uploader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Save,
  X,
  Loader2,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface PropertyFormProps {
  property?: Property | null
  onSubmit: (data: Record<string, unknown>) => Promise<true | string>
  onCancel: () => void
  // Avisa al panel si hay cambios sin guardar
  onCambios: (hay: boolean) => void
}

// Servicios: las mismas respuestas de la carga fácil y otras más precisas. Vacío = sin dato (no se muestra en la web)
const SERVICIOS = [
  { k: 'agua', t: 'Agua', op: ['Conexión existente', 'Factible', 'SEDAPISCO', 'SEDACHIN', 'EMAPICA', 'Canal de riego', 'Factible (pozo propio)', 'No disponible'] },
  { k: 'luz', t: 'Luz', op: ['Conexión existente', 'Factible', 'Transformador cercano', 'Poste cercano (150m)', 'No disponible'] },
  { k: 'desague', t: 'Desagüe', op: ['Conexión existente', 'Factible', 'Tanque séptico', 'No disponible'] },
  { k: 'internet', t: 'Internet', op: ['Disponible', 'Fibra óptica', '4G', 'No disponible'] },
]
const MATERIALES = ['concreto', 'ladrillo', 'adobe', 'mixto']

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

function leerJson<T>(texto: string | null, vacio: T): T {
  try { return texto ? (JSON.parse(texto) as T) : vacio } catch { return vacio }
}

// Lista desplegable con «sin dato». Si lo guardado no está en la lista, igual aparece: guardar no lo borra
function Lista({ id, valor, opciones, vacio = 'Sin dato', onChange }: {
  id: string; valor: string; opciones: readonly string[]; vacio?: string; onChange: (v: string) => void
}) {
  const todas = valor && !opciones.includes(valor) ? [valor, ...opciones] : opciones
  return (
    <select id={id} value={valor} onChange={(e) => onChange(e.target.value)}
      className="mt-1 h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-base md:text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <option value="">{vacio}</option>
      {todas.map((o) => <option key={o} value={o}>{mayuscula(o)}</option>)}
    </select>
  )
}

// Hoy en Lima, AAAA-MM-DD
const hoyLima = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })

const emptyForm: Record<string, string> = {
  title: '',
  slug: '',
  description: '',
  operationType: 'venta',
  propertyType: 'terreno',
  department: 'Ica',
  province: '',
  district: '',
  address: '',
  latitude: '',
  longitude: '',
  zone: '',
  areaTotal: '',
  areaBuilt: '',
  areaFront: '',
  fondo: '',
  zonificacion: '',
  price: '',
  trustScore: '50',
  papelesRevisadosEn: '',
  statusLegal: 'En Trámite',
  cargasLegales: '',
  impuestoPredial: '',
  certificadoBusqueda: '',
  comparisonMarket: '',
  agua: '',
  luz: '',
  desague: '',
  internet: '',
  dormitorios: '',
  banos: '',
  estacionamiento: '',
  pisos: '',
  anoConstruccion: '',
  materialConstruccion: '',
  kuulaUrl: '',
  droneVideoUrl: '',
  features: '',
  featured: 'false',
  estado: 'disponible',
}

function parsePropertyToForm(property?: Property | null): Record<string, string> {
  if (!property) return emptyForm
  const servicios = leerJson<Record<string, string>>(property.urbanServices, {})
  const caracteristicas = leerJson<string[]>(property.features, [])

  return {
    title: property.title || '',
    slug: property.slug || '',
    description: property.description || '',
    operationType: property.operationType || 'venta',
    propertyType: property.propertyType || 'terreno',
    department: property.department || 'Ica',
    province: property.province || '',
    district: property.district || '',
    address: property.address || '',
    latitude: property.latitude?.toString() || '',
    longitude: property.longitude?.toString() || '',
    zone: property.zone || '',
    areaTotal: property.areaTotal?.toString() || '',
    areaBuilt: property.areaBuilt?.toString() || '',
    areaFront: property.areaFront?.toString() || '',
    fondo: property.fondo?.toString() || '',
    zonificacion: property.zonificacion || '',
    price: property.price?.toString() || '',
    trustScore: property.trustScore?.toString() || '50',
    papelesRevisadosEn: property.papelesRevisadosEn || '',
    statusLegal: property.statusLegal || 'En Trámite',
    cargasLegales: property.cargasLegales || '',
    impuestoPredial: property.impuestoPredial?.toString() || '',
    certificadoBusqueda: property.certificadoBusqueda || '',
    comparisonMarket: property.comparisonMarket?.toString() || '',
    agua: servicios.agua || '',
    luz: servicios.luz || '',
    desague: servicios.desague || '',
    internet: servicios.internet || '',
    dormitorios: property.dormitorios?.toString() || '',
    banos: property.banos?.toString() || '',
    estacionamiento: property.estacionamiento?.toString() || '',
    pisos: property.pisos?.toString() || '',
    anoConstruccion: property.anoConstruccion?.toString() || '',
    materialConstruccion: property.materialConstruccion || '',
    kuulaUrl: property.kuulaUrl || '',
    droneVideoUrl: property.droneVideoUrl || '',
    features: caracteristicas.join(', '),
    featured: property.featured ? 'true' : 'false',
    estado: property.estado || 'disponible',
  }
}

export function PropertyForm({ property, onSubmit, onCancel, onCambios }: PropertyFormProps) {
  const [form, setForm] = useState(() => parsePropertyToForm(property))
  // La primera foto es la portada
  const [fotos, setFotos] = useState<string[]>(() =>
    property ? [...new Set([property.imageUrl ?? '', ...leerJson<string[]>(property.imageGallery, [])].filter(Boolean))] : []
  )
  const [subiendo, setSubiendo] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const isEditing = !!property
  const [inicial] = useState(() => JSON.stringify([form, fotos]))
  const sinGuardar = subiendo || JSON.stringify([form, fotos]) !== inicial
  useEffect(() => {
    onCambios(sinGuardar)
    return () => onCambios(false)
  }, [sinGuardar, onCambios])

  const updateField = (key: string, value: string) =>
    setForm((prev) => ({
      ...prev,
      [key]: value,
      // La dirección web sale del título solo al crear: cambiarla después rompe los links compartidos
      ...(key === 'title' && !property ? { slug: aSlug(value) } : {}),
      ...(key === 'district' ? { province: provinciaDe(value) } : {}),
    }))
  const videoMal = form.droneVideoUrl.trim() !== '' && !videoEmbed(form.droneVideoUrl)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (videoMal) return setError('El link del video no es de YouTube. Corrígelo o bórralo (pestaña Fotos).')
    setLoading(true)
    setError('')

    // Solo se guardan los servicios con dato
    const urbanServices = JSON.stringify(Object.fromEntries(SERVICIOS.map(({ k }) => [k, form[k]]).filter(([, v]) => v)))
    const features = JSON.stringify(form.features.split(',').map((f) => f.trim()).filter(Boolean))

    const payload: Record<string, unknown> = {
      title: form.title,
      slug: form.slug,
      description: form.description,
      operationType: form.operationType,
      propertyType: form.propertyType,
      department: form.department,
      province: form.province,
      district: form.district,
      address: form.address || null,
      latitude: form.latitude || null,
      longitude: form.longitude || null,
      zone: form.zone || null,
      areaTotal: form.areaTotal,
      areaBuilt: form.areaBuilt || null,
      areaFront: form.areaFront || null,
      fondo: form.fondo || null,
      zonificacion: form.zonificacion || null,
      price: form.price,
      trustScore: form.trustScore,
      statusLegal: form.statusLegal,
      cargasLegales: form.cargasLegales || null,
      impuestoPredial: form.impuestoPredial || null,
      certificadoBusqueda: form.certificadoBusqueda || null,
      comparisonMarket: form.comparisonMarket || null,
      urbanServices,
      dormitorios: form.dormitorios || null,
      banos: form.banos || null,
      estacionamiento: form.estacionamiento || null,
      pisos: form.pisos || null,
      anoConstruccion: form.anoConstruccion || null,
      materialConstruccion: form.materialConstruccion || null,
      imageUrl: fotos[0] ?? null,
      imageGallery: JSON.stringify(fotos),
      kuulaUrl: form.kuulaUrl || null,
      droneVideoUrl: videoEmbed(form.droneVideoUrl),
      features,
      featured: form.featured === 'true',
      estado: form.estado,
      // Solo si cambió: así se puede guardar lo demás aunque la base aún no tenga esta columna
      ...(form.papelesRevisadosEn !== (property?.papelesRevisadosEn ?? '') ? { papelesRevisadosEn: form.papelesRevisadosEn || null } : {}),
    }

    const resultado = await onSubmit(payload)
    if (resultado !== true) setError(resultado)
    setLoading(false)
  }

  return (
    <form id="form-propiedad" onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            {isEditing ? 'Editar Propiedad' : 'Nueva Propiedad'}
          </h2>
          <p className={`text-xs ${sinGuardar ? 'font-semibold text-amber-700' : 'text-gray-500'}`} role="status">
            {sinGuardar ? 'Tienes cambios sin guardar' : isEditing ? 'Modifica los campos deseados' : 'Completa los datos de la nueva propiedad'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-4 h-4 mr-1" /> Cancelar
          </Button>
          <Button type="submit" disabled={loading || subiendo || !form.title || !form.areaTotal || !form.price || !form.district}>
            {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
            {subiendo ? 'Subiendo fotos…' : isEditing ? 'Guardar cambios' : 'Crear propiedad'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700" role="alert">{error}</div>
      )}

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="w-full grid grid-cols-5">
          <TabsTrigger value="basic" className="text-xs px-1">Básico</TabsTrigger>
          <TabsTrigger value="fotos" className="text-xs px-1">Fotos{fotos.length ? ` (${fotos.length})` : ''}</TabsTrigger>
          <TabsTrigger value="legal" className="text-xs px-1">Legal</TabsTrigger>
          <TabsTrigger value="services" className="text-xs px-1">Servicios</TabsTrigger>
          <TabsTrigger value="extras" className="text-xs px-1">Extras</TabsTrigger>
        </TabsList>

        {/* BASIC TAB */}
        <TabsContent value="basic" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="title">Título *</Label>
              <Input id="title" value={form.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Ej: Terreno Comercial Saneado - Ica Centro" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="slug">Dirección web</Label>
              <Input id="slug" value={form.slug} onChange={(e) => updateField('slug', e.target.value)} placeholder="se arma sola con el título" className="mt-1" />
              <p className="text-xs text-gray-500 mt-1">{isEditing ? 'Si la cambias, los links que ya compartiste dejan de abrir.' : `mipropiedad.pe/propiedades/${form.slug || '…'}`}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipo Operación</Label>
                <Select value={form.operationType} onValueChange={(v) => updateField('operationType', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="venta">Venta</SelectItem>
                    <SelectItem value="alquiler">Alquiler</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tipo Propiedad *</Label>
                <Select value={form.propertyType} onValueChange={(v) => updateField('propertyType', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="terreno">Terreno</SelectItem>
                    <SelectItem value="casa">Casa</SelectItem>
                    <SelectItem value="departamento">Departamento</SelectItem>
                    <SelectItem value="local_comercial">Local Comercial</SelectItem>
                    <SelectItem value="oficina">Oficina</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="max-w-xs">
            <Label>Estado comercial</Label>
            <Select value={form.estado} onValueChange={(v) => updateField('estado', v)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="disponible">Disponible</SelectItem>
                <SelectItem value="separada">Separada</SelectItem>
                <SelectItem value="vendida">Vendida</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="max-w-md">
            <Label htmlFor="distrito">Distrito *</Label>
            <Lista id="distrito" valor={form.district} opciones={DISTRITOS_ICA} vacio="Elige el distrito" onChange={(v) => updateField('district', v)} />
            {form.district && <p className="text-xs text-gray-500 mt-1">Provincia de {form.province}, {form.department}</p>}
          </div>

          <div>
            <Label>Dirección</Label>
            <Input value={form.address} onChange={(e) => updateField('address', e.target.value)} placeholder="Av. Municipal 450, Ica" className="mt-1" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label>Área Total (m²) *</Label>
              <Input type="number" min="0" step="any" value={form.areaTotal} onChange={(e) => updateField('areaTotal', e.target.value)} placeholder="480" className="mt-1" />
            </div>
            <div>
              <Label>Área Construida (m²)</Label>
              <Input type="number" min="0" step="any" value={form.areaBuilt} onChange={(e) => updateField('areaBuilt', e.target.value)} placeholder="180" className="mt-1" />
            </div>
            <div>
              <Label>Frente (m)</Label>
              <Input type="number" min="0" step="any" value={form.areaFront} onChange={(e) => updateField('areaFront', e.target.value)} placeholder="20" className="mt-1" />
            </div>
            <div>
              <Label>Fondo (m)</Label>
              <Input type="number" min="0" step="any" value={form.fondo} onChange={(e) => updateField('fondo', e.target.value)} placeholder="25" className="mt-1" />
            </div>
            <div>
              <Label>Zonificación</Label>
              <Input value={form.zonificacion} onChange={(e) => updateField('zonificacion', e.target.value)} placeholder="RDM · Residencial de densidad media" className="mt-1" />
            </div>
            <div>
              <Label>Precio (S/) *</Label>
              <Input type="number" min="0" step="any" value={form.price} onChange={(e) => updateField('price', e.target.value)} placeholder="285000" className="mt-1" />
            </div>
          </div>

          <div>
            <Label>Descripción</Label>
            <Textarea value={form.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Descripción honesta y técnica de la propiedad..." rows={4} className="mt-1" />
          </div>
        </TabsContent>

        {/* LEGAL / TRUST TAB */}
        <TabsContent value="legal" className="space-y-4 mt-4">
          <div className="rounded-xl border border-gray-200 p-4 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={!!form.papelesRevisadosEn}
                onChange={(e) => updateField('papelesRevisadosEn', e.target.checked ? hoyLima() : '')}
                className="mt-0.5 h-5 w-5 shrink-0 accent-marca"
              />
              <span>
                <span className="block text-sm font-semibold text-gray-900">Ya revisamos los papeles de esta propiedad</span>
                <span className="block text-xs text-gray-500">Márcalo solo si alguien vio la partida de SUNARP y las cargas. Sin marcar, la web dice «Papeles declarados por el dueño» y no muestra puntaje.</span>
              </span>
            </label>
            {form.papelesRevisadosEn && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="revisados-en">Fecha de la revisión</Label>
                  <Input id="revisados-en" type="date" required max={hoyLima()} value={form.papelesRevisadosEn} onChange={(e) => e.target.value && updateField('papelesRevisadosEn', e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="trust-score">Trust Score (1-100)</Label>
                  <Input id="trust-score" type="number" min="1" max="100" value={form.trustScore} onChange={(e) => updateField('trustScore', e.target.value)} className="mt-1" />
                </div>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Estado Legal</Label>
              <Select value={form.statusLegal} onValueChange={(v) => updateField('statusLegal', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Saneado">Saneado</SelectItem>
                  <SelectItem value="En Trámite">En Trámite</SelectItem>
                  <SelectItem value="Posesión">Posesión</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Cargas Legales</Label>
            <Input value={form.cargasLegales} onChange={(e) => updateField('cargasLegales', e.target.value)} placeholder="Sin cargas ni gravámenes" className="mt-1" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Impuesto Predial (S/ año)</Label>
              <Input type="number" min="0" step="any" value={form.impuestoPredial} onChange={(e) => updateField('impuestoPredial', e.target.value)} placeholder="1200" className="mt-1" />
            </div>
            <div>
              <Label>Certificado de Búsqueda</Label>
              <Input value={form.certificadoBusqueda} onChange={(e) => updateField('certificadoBusqueda', e.target.value)} placeholder="Negativo - Sin afectaciones" className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Diferencia vs Promedio Zona (%)</Label>
              <Input type="number" step="0.1" value={form.comparisonMarket} onChange={(e) => updateField('comparisonMarket', e.target.value)} placeholder="-8.5" className="mt-1" />
              <p className="text-xs text-gray-500 mt-1">Negativo = más barato que el promedio</p>
            </div>
            <div>
              <Label>Zona / Barrio</Label>
              <Input value={form.zone} onChange={(e) => updateField('zone', e.target.value)} placeholder="Centro Comercial Ica" className="mt-1" />
            </div>
          </div>
        </TabsContent>

        {/* SERVICES / MEDIA TAB */}
        <TabsContent value="services" className="space-y-4 mt-4">
          <h3 className="text-sm font-semibold text-gray-700">Servicios</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SERVICIOS.map(({ k, t, op }) => (
              <div key={k}>
                <Label htmlFor={`servicio-${k}`}>{t}</Label>
                <Lista id={`servicio-${k}`} valor={form[k]} opciones={op} onChange={(v) => updateField(k, v)} />
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500">Lo que quede en «Sin dato» no se muestra en la web.</p>
        </TabsContent>

        {/* FOTOS TAB */}
        <TabsContent value="fotos" className="space-y-4 mt-4">
          <h3 className="text-sm font-semibold text-gray-700">Fotos de la propiedad</h3>
          <PhotoUploader fotos={fotos} onChange={setFotos} onSubiendo={setSubiendo} />

          <Separator />

          <h3 className="text-sm font-semibold text-gray-700">Enlaces (opcional)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Tour 360° (Kuula ID)</Label>
              <Input value={form.kuulaUrl} onChange={(e) => updateField('kuulaUrl', e.target.value)} placeholder="collection-id" className="mt-1" />
            </div>
            <div>
              <Label>Video de YouTube</Label>
              <Input value={form.droneVideoUrl} onChange={(e) => updateField('droneVideoUrl', e.target.value)} placeholder="Pega aquí el link del video" className="mt-1" />
              {videoMal && <p className="text-xs text-alerta mt-1">Ese link no es de YouTube.</p>}
            </div>
          </div>

        </TabsContent>

        {/* EXTRAS TAB */}
        <TabsContent value="extras" className="space-y-4 mt-4">
          <h3 className="text-sm font-semibold text-gray-700">Características del Inmueble</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label>Dormitorios</Label>
              <Input type="number" min="0" step="any" value={form.dormitorios} onChange={(e) => updateField('dormitorios', e.target.value)} placeholder="3" className="mt-1" />
            </div>
            <div>
              <Label>Baños</Label>
              <Input type="number" min="0" step="any" value={form.banos} onChange={(e) => updateField('banos', e.target.value)} placeholder="2" className="mt-1" />
            </div>
            <div>
              <Label>Estacionamiento</Label>
              <Input type="number" min="0" step="any" value={form.estacionamiento} onChange={(e) => updateField('estacionamiento', e.target.value)} placeholder="2" className="mt-1" />
            </div>
            <div>
              <Label>Pisos</Label>
              <Input type="number" min="0" step="any" value={form.pisos} onChange={(e) => updateField('pisos', e.target.value)} placeholder="2" className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Año de Construcción</Label>
              <Input type="number" min="0" step="any" value={form.anoConstruccion} onChange={(e) => updateField('anoConstruccion', e.target.value)} placeholder="2019" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="material">Material de Construcción</Label>
              <Lista id="material" valor={form.materialConstruccion} opciones={MATERIALES} onChange={(v) => updateField('materialConstruccion', v)} />
            </div>
          </div>

          <div>
            <Label>Características (separadas por coma)</Label>
            <Input value={form.features} onChange={(e) => updateField('features', e.target.value)} placeholder="Cerca al centro, Esquina, Frente amplio, Zona comercial" className="mt-1" />
            <div className="flex flex-wrap gap-1 mt-2">
              {form.features.split(',').map((f, i) => f.trim() && <Badge key={i} variant="secondary" className="text-xs">{f.trim()}</Badge>)}
            </div>
          </div>

          <Separator />

          <div>
            <Label>Ubicación en el mapa (opcional)</Label>
            <LinkMaps onCoords={(lat, lng) => { updateField('latitude', String(lat)); updateField('longitude', String(lng)) }} />
            <div className="grid grid-cols-2 gap-4">
              <Input value={form.latitude} onChange={(e) => updateField('latitude', e.target.value)} placeholder="Latitud (-14.065)" className="mt-1" />
              <Input value={form.longitude} onChange={(e) => updateField('longitude', e.target.value)} placeholder="Longitud (-75.728)" className="mt-1" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Label>Destacada</Label>
            <Select value={form.featured} onValueChange={(v) => updateField('featured', v)}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Sí</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>
      </Tabs>
    </form>
  )
}
