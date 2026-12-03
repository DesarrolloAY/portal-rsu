// Piezas de interfaz propias de G2 (texto grande y alto contraste: público adulto mayor).
import { useEffect, useState } from 'react'

export const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const TIEMPOS = { entrada: 'Entrada', fondo: 'Segundo', postre: 'Postre', bebida: 'Bebida' }
export const TIPOS_UBICACION = {
  punto_venta: 'Punto de venta',
  feria: 'Feria',
  taller: 'Taller',
  punto_encuentro: 'Punto de encuentro',
}

const COLORES_ESTADO = {
  publicado: 'bg-green-100 text-green-900',
  borrador: 'bg-stone-200 text-stone-800',
  agotado: 'bg-amber-100 text-amber-900',
  oculto: 'bg-stone-800 text-white',
  despublicado: 'bg-red-100 text-red-900',
  en_revision: 'bg-sky-100 text-sky-900',
  suspendido: 'bg-red-200 text-red-900',
  enviado_whatsapp: 'bg-sky-100 text-sky-900',
  confirmado: 'bg-amber-100 text-amber-900',
  entregado: 'bg-green-100 text-green-900',
  cancelado: 'bg-red-100 text-red-900',
}

const ETIQUETAS_ESTADO = { enviado_whatsapp: 'Enviado por WhatsApp', en_revision: 'En revisión' }

export function Estado({ valor }) {
  return (
    <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-bold ${COLORES_ESTADO[valor] || 'bg-stone-100'}`}>
      {ETIQUETAS_ESTADO[valor] || (valor ? valor[0].toUpperCase() + valor.slice(1) : '—')}
    </span>
  )
}

export function Aviso({ tipo = 'error', children }) {
  if (!children) return null
  const estilo = tipo === 'ok' ? 'bg-green-50 text-green-900 ring-green-200' : 'bg-red-50 text-red-800 ring-red-200'
  return (
    // La key hace que cada mensaje nuevo vuelva a entrar, aunque el aviso ya estuviera visible.
    <p key={String(children)} role={tipo === 'ok' ? 'status' : 'alert'} className={`g2-aviso rounded-2xl p-4 font-semibold ring-1 ${estilo}`}>
      {children}
    </p>
  )
}

export function Cargando({ texto = 'Cargando...' }) {
  return <p className="p-8 text-center text-lg text-stone-500" aria-busy="true">{texto}</p>
}

export function Campo({ etiqueta, ayuda, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block font-bold">{etiqueta}</span>
      {children}
      {ayuda && <span className="mt-1 block text-sm text-stone-500">{ayuda}</span>}
      {error && <span className="mt-1 block text-sm font-semibold text-red-700">{error}</span>}
    </label>
  )
}

export const claseInput =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base text-tinta placeholder:text-stone-500 transition-[border-color,box-shadow] duration-150 focus:border-maiz-500 focus:outline-none focus:ring-4 focus:ring-maiz-300/60'
export const claseBoton =
  'rounded-xl bg-terracota-700 px-5 py-2.5 font-extrabold text-white transition-colors duration-150 hover:bg-terracota-900 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'
export const claseBotonSec =
  'rounded-xl bg-white px-4 py-2 font-bold text-terracota-700 ring-1 ring-terracota-700/30 transition-colors duration-150 hover:bg-terracota-50 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'

/** Hook para llamadas que dependen de parámetros, con recarga manual. */
export function useCarga(fn, deps) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let vivo = true
    setEstado((e) => ({ ...e, cargando: true, error: '' }))
    fn()
      .then((datos) => vivo && setEstado({ datos, cargando: false, error: '' }))
      .catch((err) => vivo && setEstado({ datos: null, cargando: false, error: err.message }))
    return () => {
      vivo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version])

  return { ...estado, recargar: () => setVersion((v) => v + 1), setDatos: (d) => setEstado((e) => ({ ...e, datos: d })) }
}

export function Paginacion({ pagina, onCambiar }) {
  if (!pagina || pagina.last_page <= 1) return null
  return (
    <nav aria-label="Páginas" className="mt-6 flex items-center justify-center gap-3">
      <button type="button" className={claseBotonSec} disabled={pagina.current_page <= 1} onClick={() => onCambiar(pagina.current_page - 1)}>
        ← Anterior
      </button>
      <span className="font-bold">
        Página {pagina.current_page} de {pagina.last_page}
      </span>
      <button type="button" className={claseBotonSec} disabled={pagina.current_page >= pagina.last_page} onClick={() => onCambiar(pagina.current_page + 1)}>
        Siguiente →
      </button>
    </nav>
  )
}

/** ¿Está abierto ahora? horarios: [{dia_semana 1..7, hora_inicio 'HH:MM:SS', hora_fin}] */
export function abiertoAhora(horarios = []) {
  const ahora = new Date()
  const dia = ahora.getDay() === 0 ? 7 : ahora.getDay()
  const hhmm = ahora.toTimeString().slice(0, 5)
  return horarios.some((h) => Number(h.dia_semana) === dia && h.hora_inicio.slice(0, 5) <= hhmm && hhmm < h.hora_fin.slice(0, 5))
}
