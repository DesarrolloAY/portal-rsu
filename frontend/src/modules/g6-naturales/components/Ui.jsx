// Piezas visuales del módulo G6: sobrias, de letra grande y buen contraste.
export const VERDE = '#4E7A2E'
export const VERDE_OSC = '#355420'

export const ESTADO = {
  publicado: ['Publicado', 'bg-green-100 text-green-900'],
  borrador: ['Borrador', 'bg-stone-200 text-stone-800'],
  agotado: ['Agotado', 'bg-amber-100 text-amber-900'],
  oculto: ['Oculto', 'bg-stone-300 text-stone-700'],
}
export const REVISION = {
  pendiente: ['Por revisar', 'bg-amber-100 text-amber-900'],
  aprobada: ['Aprobado', 'bg-green-100 text-green-900'],
  observada: ['Con observaciones', 'bg-red-100 text-red-900'],
}

export function Etiqueta({ mapa, valor }) {
  const [texto, clase] = mapa[valor] || [valor, 'bg-stone-200 text-stone-800']
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${clase}`}>{texto}</span>
}

export function Aviso({ tipo = 'error', children }) {
  if (!children) return null
  const clase = { error: 'bg-red-50 text-red-900 ring-red-200', ok: 'bg-green-50 text-green-900 ring-green-200', info: 'bg-sky-50 text-sky-900 ring-sky-200' }[tipo]
  return <p role={tipo === 'error' ? 'alert' : 'status'} className={`rounded-2xl p-4 font-semibold ring-1 ${clase}`}>{children}</p>
}

export const Boton = ({ children, variante = 'primario', className = '', ...p }) => {
  const base = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-lg font-extrabold transition disabled:cursor-not-allowed disabled:opacity-50'
  const v = {
    primario: 'text-white hover:brightness-90',
    borde: 'border-2 border-stone-300 bg-white text-tinta hover:border-stone-500',
    peligro: 'border-2 border-red-300 bg-white text-red-800 hover:bg-red-50',
  }[variante]
  return (
    <button type="button" {...p} style={variante === 'primario' ? { backgroundColor: VERDE, ...p.style } : p.style} className={`${base} ${v} ${className}`}>
      {children}
    </button>
  )
}

export const Campo = ({ etiqueta, ayuda, children }) => (
  <label className="block">
    <span className="mb-1 block text-lg font-bold">{etiqueta}</span>
    {children}
    {ayuda && <span className="mt-1 block text-base text-stone-600">{ayuda}</span>}
  </label>
)

export const entrada = 'min-h-12 w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-2 text-lg focus:border-[#4E7A2E] focus:outline-none'
