'use client'

import { useState, useCallback, useEffect } from 'react'
import { useAdminProperties } from '@/components/admin/use-admin-properties'
import { PropertyForm } from '@/components/admin/property-form'
import { CargaFacil } from '@/components/admin/carga-facil'
import { PropertiesTable } from '@/components/admin/properties-table'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { Property } from '@/stores/property-store'
import {
  Building2,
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
import { toast } from 'sonner'

// Explica en simple por qué no se guardó (lo que responde el servidor)
async function motivoError(res: Response): Promise<string> {
  if (res.status === 401) return 'Tu sesión venció. Escribe tu clave y vuelve a tocar el botón.'
  const data = await res.json().catch(() => null)
  if (res.status === 429) return 'Demasiados intentos seguidos. Espera un minuto y vuelve a tocar el botón.'
  const e = data?.error
  const msg: string = typeof e === 'string' ? e : (e?.message ?? '')
  if (/duplicate key|slug/i.test(msg)) return 'Ya existe una propiedad con ese título. Cambia el título y vuelve a intentar.'
  if (/fetch failed|ECONN|timeout/i.test(msg)) return 'La base de datos no respondió. Espera un momento e inténtalo otra vez.'
  if (res.status >= 500 || !msg) return `El servidor no respondió (error ${res.status}). Espera un momento e inténtalo otra vez.`
  return `No se pudo guardar: ${msg}`
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authPassword, setAuthPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [adminTab, setAdminTab] = useState('dashboard')
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formCompleto, setFormCompleto] = useState(false)

  const {
    properties: adminProperties,
    loading: adminLoading,
    stats,
    fetchProperties: fetchAdminProperties,
    deleteProperty,
    toggleActive,
    toggleFeatured,
  } = useAdminProperties()

  const [sesionVencida, setSesionVencida] = useState(false)

  // Sesión: se confirma con el servidor (la cookie dura 12 h; la pestaña puede seguir abierta más tiempo)
  useEffect(() => {
    if (sessionStorage.getItem('mp_admin_auth') !== 'true') return
    fetch('/api/admin/auth')
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setIsAuthenticated(true)
        else sessionStorage.removeItem('mp_admin_auth')
      })
      .catch(() => setIsAuthenticated(true))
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
        setSesionVencida(false)
        sessionStorage.setItem('mp_admin_auth', 'true')
        setAuthPassword('')
        toast.success('Panel de administración desbloqueado')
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
    sessionStorage.removeItem('mp_admin_auth')
    setEditingProperty(null)
    setShowForm(false)
    toast.success('Sesión cerrada')
  }

  const refreshAll = useCallback(async () => {
    await fetchAdminProperties()
  }, [fetchAdminProperties])

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll()
    }
  }, [isAuthenticated, refreshAll])

  const handleCreateProperty = async (data: Record<string, unknown>): Promise<true | string> => {
    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        toast.success('Propiedad guardada')
        setShowForm(false)
        setFormCompleto(false)
        await refreshAll()
        return true
      }
      const motivo = await motivoError(res)
      toast.error(motivo)
      return motivo
    } catch {
      const motivo = 'No hay conexión a internet. Revisa tu señal e inténtalo otra vez.'
      toast.error(motivo)
      return motivo
    }
  }

  const handleUpdateProperty = async (data: Record<string, unknown>): Promise<true | string> => {
    if (!editingProperty) return 'No hay propiedad elegida'
    try {
      const res = await fetch(`/api/properties/${editingProperty.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        toast.success('Propiedad actualizada')
        setEditingProperty(null)
        setShowForm(false)
        await refreshAll()
        return true
      }
      const motivo = await motivoError(res)
      toast.error(motivo)
      return motivo
    } catch {
      const motivo = 'No hay conexión a internet. Revisa tu señal e inténtalo otra vez.'
      toast.error(motivo)
      return motivo
    }
  }

  const handleDeleteProperty = async (property: Property) => {
    const success = await deleteProperty(property.id)
    if (success) {
      toast.success('Propiedad eliminada')
      await refreshAll()
    } else {
      toast.error('Error al eliminar')
    }
    return success
  }

  const openEditForm = (property: Property) => {
    setEditingProperty(property)
    setShowForm(true)
  }

  // --- LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center fachada-ventanas p-4">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <h1 className="sr-only">{BRAND.name}</h1>
            {/* eslint-disable-next-line @next/next/no-img-element */}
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
            <a
              href="/"
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <ArrowRight className="w-3 h-3 rotate-180" />
              Volver al sitio público
            </a>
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
      {/* Admin Header */}
      <header className="sticky top-0 z-50 bg-noche text-white">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/marca/mipropiedad-horizontal-blanco.svg" alt={BRAND.name} className="h-5 w-auto" />
              <span className="text-[10px] text-luz font-semibold ml-1">Admin</span>
            </a>
            <Separator orientation="vertical" className="h-6 bg-white/20" />
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-semibold hidden sm:inline">Administración</span>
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
            <a href="/">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white h-8 text-xs gap-1.5"
              >
                Ver sitio
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </a>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-red-400 h-8 text-xs"
              onClick={handleLogout}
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
                  onSubmit={handleCreateProperty}
                  onCancel={() => setShowForm(false)}
                  onCompleto={() => setFormCompleto(true)}
                />
              ) : (
              <PropertyForm
                property={editingProperty}
                onSubmit={editingProperty ? handleUpdateProperty : handleCreateProperty}
                onCancel={() => {
                  setShowForm(false)
                  setEditingProperty(null)
                  setFormCompleto(false)
                }}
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

                <Button
                  size="sm"
                  className="h-8 text-xs gap-1.5 bg-marca hover:bg-marca-hover sm:hidden"
                  onClick={() => {
                    setEditingProperty(null)
                    setFormCompleto(false)
                    setShowForm(true)
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nuevo
                </Button>
              </div>

              <TabsContent value="dashboard">
                <AdminDashboard stats={stats} loading={adminLoading} />
              </TabsContent>

              <TabsContent value="properties">
                <PropertiesTable
                  properties={adminProperties as unknown as Property[]}
                  onEdit={openEditForm}
                  onDelete={handleDeleteProperty}
                  onToggleActive={(p) => { toggleActive(p as never); toast.success('Estado actualizado') }}
                  onToggleFeatured={(p) => { toggleFeatured(p as never); toast.success('Destacado actualizado') }}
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
