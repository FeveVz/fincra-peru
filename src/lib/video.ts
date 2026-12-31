// Link de YouTube (normal, corto o shorts) al formato que se puede mostrar en la ficha
export function videoEmbed(link: string): string | null {
  const t = link.trim()
  if (!t) return null
  const m = t.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/)
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}
