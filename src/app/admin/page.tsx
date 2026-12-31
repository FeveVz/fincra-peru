'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAdminProperties } from '@/components/admin/use-admin-properties'
import { PropertyForm } from '@/components/admin/property-form'
import { CargaFacil } from '@/components/admin/carga-facil'
import { PropertiesTable } from '@/components/admin/properties-table'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { Property } from '@/stores/property-store'
import {
  Settings,
  Plus,
  Table2,
  LayoutDashboard,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BRAND } from '@/lib/brand'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'

export default function AdminPage() {
  const [comprobando, setComprobando] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authPassword, setAuthPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [adminTab, setAdminTab] = useState('dashboard')
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formCompleto, setFormCompleto] = useState(false)

  const { properties, loading, error: errorLista, cargar, guardar } = useAdminProperties()

  const router = useRouter()
  const [sinGuardar, setSinGuardar] = useState(false)
  // Lo que la persona quiso hacer con cambios sin guardar: espera a que confirme
  const [salida, setSalida] = useState<{ hacer: () => void } | null>(null)
  const intentarSalir = (hacer: () => void) => (sinGuardar ? setSalida({ hacer }) : hacer())

  const [sesionVencida, setSesionVencida] = useState(false)

  // Sesión: la confirma el servidor (la cookie dura 12 h y sirve para todas las pestañas)
  useEffect(() => {
    fetch('/api/admin/auth')
      .then((r) => r.json())
      .then((d) => setIsAuthenticated(d.ok === true))
      .catch(() => {})
      .finally(() => setComprobando(false))
  }, [])

  // Si el servidor responde «No autorizado» a mitad del trabajo, se pide la clave encima,
  // sin cerrar el formulario: así no se pierde lo que se estaba cargando
  useEffect(() => {
    const original = window.fetch
    window.fetch = async (...args) => {
      const res = await original(...args)
      const url = String(args[0] instanceof Request ? args[0].url : args[0])
      if (res.status === 401 && url.includes('/api/') && !url.includes('/api/admin/auth')) setSesionVencida(true)
      return res
    }
    return () => { window.fetch = original }
  }, [])

  const handleLogin = async () => {
    if (!authPassword.trim()) {
      setAuthError('Ingresa la contraseña')
      return
    }

    setAuthLoading(true)
    setAuthError('')

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: authPassword }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setIsAuthenticated(true)
        setAuthPassword('')
        if (sesionVencida) cargar()
        setSesionVencida(false)
      } else {
        setAuthError(data.error || 'Contraseña incorrecta')
        if (data.remaining !== undefined && data.remaining <= 2 && data.remaining > 0) {
          setAuthError(`${data.error}. ${data.remaining} intentos restantes.`)
        }
      }
    } catch {
      setAuthError('Error de conexión')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleLogin()
    }
  }

  const handleLogout = () => {
    fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {})
    setIsAuthenticated(false)
    setEditingProperty(null)
    setShowForm(false)
    toast.success('Sesión cerrada')
  }

  useEffect(() => {
    if (isAuthenticated) cargar()
  }, [isAuthenticated, cargar])

  const cerrarFormulario = () => {
    setShowForm(false)
    setFormCompleto(false)
    setEditingProperty(null)
  }

  // Cerrar la pestaña o recargar: pregunta el navegador. Botón «atrás»: preguntamos nosotros,
  // con una entrada extra en el historial para que la primera vez no saque del panel.
  useEffect(() => {
    if (!sinGuardar) return
    const alCerrar = (e: BeforeUnloadEvent) => e.preventDefault()
    const alVolver = () => {
      window.history.pushState(null, '')
      setSalida({ hacer: cerrarFormulario })
    }
    window.history.pushState(null, '')
    window.addEventListener('beforeunload', alCerrar)
    window.addEventListener('popstate', alVolver)
    return () => {
      window.removeEventListener('beforeunload', alCerrar)
      window.removeEventListener('popstate', alVolver)
    }
  }, [sinGuardar])

  // Crea o edita según haya una propiedad elegida
  const guardarPropiedad = async (datos: Record<string, unknown>): Promise<true | string> => {
    const r = editingProperty ? await guardar('PUT', editingProperty.id, datos) : await guardar('POST', null, datos)
    if (r === true) {
      toast.success(datos.active === false ? 'Guardada sin publicar' : 'Propiedad guardada')
      cerrarFormulario()
    }
    return r
  }

  const eliminar = async (p: Property) => {
    const r = await guardar('DELETE', p.id)
    if (r === true) toast.success('Propiedad eliminada')
    else toast.error(r)
  }

  const cambiar = async (p: Property, datos: Record<string, unknown>, listo: string) => {
    const r = await guardar('PUT', p.id, datos)
    if (r === true) toast.success(listo)
    else toast.error(r)
  }

  const irAlSitio = (e: React.MouseEvent) => {
    if (!sinGuardar || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    intentarSalir(() => router.push('/'))
  }

  const openEditForm = (property: Property) => {
    setEditingProperty(property)
    setShowForm(true)
  }

  if (comprobando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-niebla">
        <Loader2 className="w-6 h-6 animate-spin text-marca" aria-label="Cargando" />
      </div>
    )
  }

  // --- LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center fachada-ventanas p-4">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="sr-only">{BRAND.name}</h1>
            <img src="/marca/mipropiedad-horizontal-blanco.svg" alt={BRAND.name} className="h-9 w-auto mx-auto drop-shadow-[0_0_24px_rgba(255,200,97,0.35)]" />
            <p className="text-xs text-white/70 mt-2">Panel de Administración</p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-marca/10 flex items-center justify-center">
                <Lock className="w-5 h-5 text-marca" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">Acceso Restringido</h2>
                <p className="text-[11px] text-gray-500">Ingresa tu contraseña para continuar</p>
              </div>
            </div>

            {authError && (
              <div className={`flex items-start gap-2 p-3 rounded-lg text-sm mb-4 ${
                authError.includes('Demasiados')
                  ? 'bg-red-50 border border-red-200 text-red-700'
                  : 'bg-amber-50 border border-amber-200 text-amber-700'
              }`}>
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <Label htmlFor="admin-pwd" className="text-xs text-gray-600">Contraseña</Label>
                <div className="relative mt-1">
                  <Input
                    id="admin-pwd"
                    type={showPassword ? 'text' : 'password'}
                    value={authPassword}
                    onChange={(e) => {
                      setAuthPassword(e.target.value)
                      setAuthError('')
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="••••••••"
                    className="pr-10 h-11"
                    autoFocus
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ocultar la contraseña' : 'Ver la contraseña'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                onClick={handleLogin}
                disabled={authLoading || !authPassword.trim()}
                className="w-full h-11 bg-marca hover:bg-marca-hover gap-2"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Ingresar al Panel
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/60">
            <Link
              href="/"
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <ArrowRight className="w-3 h-3 rotate-180" />
              Volver al sitio público
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // --- ADMIN DASHBOARD ---
  return (
    <div className="min-h-screen flex flex-col bg-niebla">
      {sesionVencida && (
        <div className="fixed inset-0 z-[100] bg-noche/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="sesion-vencida">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
            <h2 id="sesion-vencida" className="text-lg font-bold text-noche">Tu sesión venció</h2>
            <p className="text-sm text-gray-600 mt-1">Por seguridad, la sesión dura 12 horas. Escribe tu clave para seguir: lo que estabas cargando no se pierde.</p>
            <input type="password" autoFocus value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} onKeyDown={handleKeyDown}
              placeholder="Contraseña" className="mt-4 w-full h-11 px-3 rounded-lg border-[1.5px] border-gray-300 focus:border-marca outline-none" />
            {authError && <p className="text-sm text-alerta mt-2">{authError}</p>}
            <button type="button" onClick={handleLogin} disabled={authLoading || !authPassword.trim()}
              className="mt-4 w-full h-11 rounded-lg bg-marca text-white font-bold disabled:opacity-50">
              {authLoading ? 'Entrando…' : 'Seguir'}
            </button>
          </div>
        </div>
      )}
      <AlertDialog open={!!salida} onOpenChange={(abierto) => { if (!abierto) setSalida(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tienes cambios sin guardar</AlertDialogTitle>
            <AlertDialogDescription>
              {editingProperty ? 'Si sales ahora, se pierde lo que cambiaste en esta propiedad.' : 'Si sales ahora, se pierde lo que cargaste de esta propiedad.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="ghost"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() => { const hacer = salida?.hacer; setSalida(null); setSinGuardar(false); hacer?.() }}
            >
              Salir sin guardar
            </Button>
            <AlertDialogCancel>Seguir editando</AlertDialogCancel>
            {editingProperty && (
              <Button onClick={() => { setSalida(null); (document.getElementById('form-propiedad') as HTMLFormElement | null)?.requestSubmit() }}>
                Guardar cambios
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Admin Header */}
      <header className="sticky top-0 z-50 bg-noche text-white">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" onClick={irAlSitio} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <img src="/marca/mipropiedad-horizontal-blanco.svg" alt={BRAND.name} className="h-4 sm:h-5 w-auto" />
              <span className="hidden sm:inline text-[10px] text-luz font-semibold ml-1">Admin</span>
            </Link>
            <Separator orientation="vertical" className="h-6 bg-white/20 hidden sm:block" />
            <div className="hidden sm:flex items-center gap-2">
              <Settings className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-semibold">Administración</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!showForm && (
              <Button
                size="sm"
                className="h-8 text-xs gap-1.5 bg-marca hover:bg-marca-hover"
                onClick={() => {
                  setEditingProperty(null)
                  setFormCompleto(false)
                  setShowForm(true)
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Nueva Propiedad</span>
                <span className="sm:hidden">Nuevo</span>
              </Button>
            )}
            <Link href="/" onClick={irAlSitio}>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white h-8 text-xs gap-1.5"
              >
                <span className="hidden min-[360px]:inline">Ver sitio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-red-400 h-8 text-xs shrink-0"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              onClick={() => intentarSalir(handleLogout)}
            >
              <Lock className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {showForm ? (
            <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-6">
              {!editingProperty && !formCompleto ? (
                <CargaFacil
                  onSubmit={guardarPropiedad}
                  onCancel={() => intentarSalir(cerrarFormulario)}
                  onCompleto={() => intentarSalir(() => setFormCompleto(true))}
                  onCambios={setSinGuardar}
                />
              ) : (
              <PropertyForm
                property={editingProperty}
                onSubmit={guardarPropiedad}
                onCancel={() => intentarSalir(cerrarFormulario)}
                onCambios={setSinGuardar}
              />
              )}
            </div>
          ) : (
            <Tabs value={adminTab} onValueChange={setAdminTab}>
              <div className="flex items-center justify-between mb-6">
                <TabsList>
                  <TabsTrigger value="dashboard" className="text-xs gap-1.5">
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    Dashboard
                  </TabsTrigger>
                  <TabsTrigger value="properties" className="text-xs gap-1.5">
                    <Table2 className="w-3.5 h-3.5" />
                    Propiedades
                  </TabsTrigger>
                </TabsList>
              </div>

              {errorLista && (
                <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                  <span className="flex-1">{errorLista}</span>
                  <button type="button" onClick={cargar} className="font-bold underline">Reintentar</button>
                </div>
              )}

              <TabsContent value="dashboard">
                <AdminDashboard propiedades={properties} cargando={loading} />
              </TabsContent>

              <TabsContent value="properties">
                <PropertiesTable
                  properties={properties}
                  cargando={loading}
                  onEdit={openEditForm}
                  onDelete={eliminar}
                  onToggleActive={(p) => cambiar(p, { active: !p.active }, p.active ? 'Ya no se ve en la web' : 'Ya se ve en la web')}
                  onToggleFeatured={(p) => cambiar(p, { featured: !p.featured }, p.featured ? 'Ya no está destacada' : 'Ahora es destacada')}
                  onViewPublic={(p) => {
                    window.open(`/propiedades/${p.slug}`, '_blank')
                  }}
                />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
    </div>
  )
}
