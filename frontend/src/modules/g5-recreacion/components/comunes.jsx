import { useCallback, useEffect, useState } from 'react'

/** Escudo simple en SVG: el portal no trae librería de íconos. */
export function SelloRSU({ className = '' }) {
  return (
    <span className={`g5-sello ${className}`}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />
        <path d="m8.5 12 2.5 2.5 4.5-5" />
      </svg>
      Oferta Verificada RSU
    </span>
  )
}

export function Cargando({ texto = 'Cargando...' }) {
  return <p className="p-10 text-center text-lg" role="status">{texto}</p>
}

export function ErrorCarga({ error, reintentar }) {
  return (
    <div className="mx-auto max-w-lg p-10 text-center">
      <p className="g5-error mb-4 text-lg">{error?.message || 'No pudimos cargar la información.'}</p>
      {reintentar && <button type="button" className="g5-boton" onClick={reintentar}>Intentar otra vez</button>}
    </div>
  )
}

/** Carga datos de la API y expone recargar(); cancela la petición si el componente se desmonta. */
export function useCarga(cargar, deps = []) {
  const [estado, setEstado] = useState({ datos: null, error: null, cargando: true })
  const [vuelta, setVuelta] = useState(0)
  useEffect(() => {
    const control = new AbortController()
    setEstado((e) => ({ ...e, cargando: true, error: null }))
    cargar(control.signal)
      .then((datos) => setEstado({ datos, error: null, cargando: false }))
      .catch((error) => error.name !== 'AbortError' && setEstado({ datos: null, error, cargando: false }))
    return () => control.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, vuelta])
  return { ...estado, setDatos: (f) => setEstado((e) => ({ ...e, datos: f(e.datos) })), recargar: () => setVuelta((v) => v + 1) }
}

/** Aviso breve en la esquina; se va solo. */
export function useAviso() {
  const [aviso, setAviso] = useState(null)
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4500)
    return () => clearTimeout(t)
  }, [aviso])
  const nodo = aviso && (
    <div
      role="status"
      className={`fixed right-4 bottom-24 z-50 max-w-sm rounded-2xl px-5 py-3 text-white shadow-lg ${aviso.error ? 'bg-[#b3261e]' : 'bg-[#1f5a4c]'}`}
    >
      {aviso.texto}
    </div>
  )
  const avisar = useCallback((texto, error = false) => setAviso({ texto, error }), [])
  return [nodo, avisar]
}

export function Campo({ etiqueta, error, ayuda, children, id }) {
  return (
    <div>
      <label htmlFor={id} className="g5-etiqueta">{etiqueta}</label>
      {children}
      {ayuda && !error && <p className="g5-tinta-2 mt-1 text-sm">{ayuda}</p>}
      {error && <p className="g5-error mt-1 text-sm" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export function Filtros({ opciones, valor, alCambiar, etiqueta }) {
  return (
    <div role="group" aria-label={etiqueta} className="mb-6 flex flex-wrap gap-2">
      {opciones.map((o) => (
        <button key={o.id} type="button" aria-pressed={valor === o.id} onClick={() => alCambiar(o.id)} className="g5-pildora">
          {o.texto}
          {o.cantidad !== undefined && <span className="ml-1.5 tabular-nums opacity-80">{o.cantidad}</span>}
        </button>
      ))}
    </div>
  )
}

export function Vacio({ texto }) {
  return <p className="rounded-2xl border-2 border-dashed border-[var(--g5-linea)] p-8 text-center text-lg g5-tinta-2">{texto}</p>
}
