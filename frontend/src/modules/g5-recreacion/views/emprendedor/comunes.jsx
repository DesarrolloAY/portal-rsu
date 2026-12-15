import { Inbox } from '../../vendor/iconos'

export const ESTADO = {
  pendiente: { texto: 'Por responder', clase: 'text-aviso' },
  confirmada: { texto: 'Aceptada', clase: 'text-bosque' },
  rechazada: { texto: 'Rechazada', clase: 'text-tinta-2' },
  completada: { texto: 'Atendida', clase: 'text-tinta-2' },
  cancelada: { texto: 'Cancelada', clase: 'text-tinta-2' },
}

export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

/** "hace 5 min", "hace 3 h", "ayer", "el 12 de noviembre". */
export function haceCuanto(fecha) {
  if (!fecha) return null
  const d = new Date(fecha)
  if (Number.isNaN(d.getTime())) return null
  const minutos = Math.round((Date.now() - d.getTime()) / 60000)
  if (minutos < 1) return 'hace un momento'
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `hace ${horas} h`
  if (horas < 48) return 'ayer'
  return `el ${d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long' })}`
}

export function Titulo({ children, bajada, accion }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] text-acento">{children}</h1>
        {bajada && <p className="mt-2 max-w-2xl text-lg text-tinta-2">{bajada}</p>}
      </div>
      {accion}
    </div>
  )
}

export function Vacio({ texto }) {
  return (
    <div className="rounded-[1.25rem] border border-dashed border-linea-fuerte p-10 text-center text-lg text-tinta-2">
      <Inbox className="mx-auto size-8 text-tinta-3" aria-hidden="true" />
      <p className="mx-auto mt-3 max-w-md">{texto}</p>
    </div>
  )
}

/** Pastillas para filtrar una lista, con la cantidad de cada filtro. */
export function Filtros({ opciones, valor, alCambiar, etiqueta }) {
  return (
    <div role="group" aria-label={etiqueta} className="mb-6 flex flex-wrap gap-2">
      {opciones.map(({ id, texto, cantidad }) => {
        const activo = valor === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={activo}
            onClick={() => alCambiar(id)}
            className={`h-11 cursor-pointer rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors duration-150 ${
              activo
                ? 'border-carbon bg-carbon text-hueso'
                : 'border-linea-fuerte text-tinta-2 hover:border-carbon hover:text-carbon'
            }`}
          >
            {texto}
            <span className={`ml-2 tabular-nums ${activo ? 'text-hueso/75' : 'text-tinta-3'}`}>
              {cantidad}
            </span>
          </button>
        )
      })}
    </div>
  )
}
