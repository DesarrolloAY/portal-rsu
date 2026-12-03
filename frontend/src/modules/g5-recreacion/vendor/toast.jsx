/* eslint-disable react-refresh/only-export-components */
/**
 * Avisos flotantes con la misma API que se usaba de `sonner` (toast, toast.success,
 * toast.error, toast.info y <Toaster />), sin dependencias.
 */
import { useEffect, useState } from 'react'

const oyentes = new Set()
let siguiente = 1

function emitir(tipo, titulo, opciones = {}) {
  const aviso = { id: opciones.id ?? siguiente++, tipo, titulo, descripcion: opciones.description }
  oyentes.forEach((f) => f(aviso))
  return aviso.id
}

export const toast = Object.assign((titulo, o) => emitir('normal', titulo, o), {
  success: (titulo, o) => emitir('exito', titulo, o),
  error: (titulo, o) => emitir('error', titulo, o),
  info: (titulo, o) => emitir('normal', titulo, o),
})

const MARCA = { exito: 'bg-bosque', error: 'bg-rojo', normal: 'bg-acento' }

export function Toaster({ position = 'top-center', duration = 2600, offset = {} }) {
  const [avisos, setAvisos] = useState([])
  useEffect(() => {
    const recibir = (a) => {
      setAvisos((lista) => [...lista.filter((x) => x.id !== a.id), a].slice(-3))
      setTimeout(() => setAvisos((lista) => lista.filter((x) => x !== a)), a.tipo === 'error' ? duration * 2 : duration)
    }
    oyentes.add(recibir)
    return () => oyentes.delete(recibir)
  }, [duration])

  const arriba = position.startsWith('top')
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4"
      style={arriba ? { top: offset.top ?? 24 } : { bottom: offset.bottom ?? 24 }}
    >
      {avisos.map((a) => (
        <div
          key={a.id}
          role={a.tipo === 'error' ? 'alert' : 'status'}
          className="g5-aviso pointer-events-auto flex w-full max-w-sm gap-3 rounded-xl border border-linea bg-hoja px-4 py-3 text-[0.9375rem] text-carbon shadow-elevada"
        >
          <span className={`mt-1.5 size-2 shrink-0 rounded-full ${MARCA[a.tipo]}`} aria-hidden="true" />
          <span>
            <span className="block font-semibold">{a.titulo}</span>
            {a.descripcion && <span className="block text-tinta-2">{a.descripcion}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}
