// Símbolo de marca con UNA sola ventana encendida (regla del manual)
type Luz = 'tl' | 'tr' | 'bl' | 'br'
const AZUL = '#1D3A9E'
const LUZ = '#FFC861'
export function VentanaPaso({ luz, className = 'w-12 h-12' }: { luz: Luz; className?: string }) {
  const c = (k: Luz) => (k === luz ? LUZ : AZUL)
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M18 6H43A3 3 0 0 1 46 9V43A3 3 0 0 1 43 46H9A3 3 0 0 1 6 43V18A12 12 0 0 1 18 6Z" fill={c('tl')} />
      <path d="M57 6H82A12 12 0 0 1 94 18V43A3 3 0 0 1 91 46H57A3 3 0 0 1 54 43V9A3 3 0 0 1 57 6Z" fill={c('tr')} />
      <path d="M9 54H43A3 3 0 0 1 46 57V91A3 3 0 0 1 43 94H18A12 12 0 0 1 6 82V57A3 3 0 0 1 9 54Z" fill={c('bl')} />
      <path d="M57 54H91A3 3 0 0 1 94 57V82A12 12 0 0 1 82 94H57A3 3 0 0 1 54 91V57A3 3 0 0 1 57 54Z" fill={c('br')} />
    </svg>
  )
}
