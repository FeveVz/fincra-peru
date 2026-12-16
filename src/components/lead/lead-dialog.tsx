'use client'

import { createContext, useCallback, useContext, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { LeadForm } from './lead-form'
import { evento } from '@/lib/tracking'

type Abrir = (opciones?: { proyecto?: string; via?: 'whatsapp' | 'visita' }) => void
const Contexto = createContext<Abrir>(() => {})

export const useLeadDialog = () => useContext(Contexto)

export function LeadDialogProvider({ proyectos, children }: { proyectos: string[]; children: React.ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  const [opciones, setOpciones] = useState<{ proyecto?: string; via?: 'whatsapp' | 'visita' }>({})

  const abrir = useCallback<Abrir>((o = {}) => {
    setOpciones(o)
    setAbierto(true)
    evento('InitiateCheckout', { content_name: o.proyecto || 'General' })
  }, [])

  const whatsapp = opciones.via === 'whatsapp'
  return (
    <Contexto.Provider value={abrir}>
      {children}
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{whatsapp ? 'Te atendemos por WhatsApp' : 'Agenda tu visita'}</DialogTitle>
            <DialogDescription>
              {whatsapp
                ? 'Déjanos tu nombre y celular y abrimos el chat con un asesor.'
                : 'Déjanos tus datos y un asesor te llama para coordinar día y hora.'}
              {opciones.proyecto ? ` Proyecto: ${opciones.proyecto}.` : ''}
            </DialogDescription>
          </DialogHeader>
          <LeadForm
            key={`${opciones.proyecto}-${opciones.via}`}
            proyectos={proyectos}
            proyecto={opciones.proyecto}
            despues={whatsapp ? 'whatsapp' : 'gracias'}
            boton={whatsapp ? 'Abrir WhatsApp' : 'Quiero visitar'}
          />
        </DialogContent>
      </Dialog>
    </Contexto.Provider>
  )
}
