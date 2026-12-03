import { useCallback, useEffect, useState } from 'react'

export const TIPO_LEGIBLE = {
  plato_tipico: 'Plato',
  espacio_recreacional: 'Espacio',
  hierba_medicinal: 'Hierba',
  artesania: 'Artesanía',
}

export const ESTADO_SOLICITUD = {
  pendiente: { texto: 'Por responder', clase: 'text-aviso' },
  confirmada: { texto: 'Aceptada', clase: 'text-bosque' },
  completada: { texto: 'Atendida', clase: 'text-tinta-2' },
  rechazada: { texto: 'Rechazada', clase: 'text-tinta-2' },
  cancelada: { texto: 'Cancelada', clase: 'text-tinta-2' },
}

/** Carga datos de la API y los recarga a pedido; los errores van a `alFallar`. */
export function useDatos(cargar, alFallar, dependencias = []) {
  const [datos, setDatos] = useState(null)
  const recargar = useCallback(
    () =>
      cargar()
        .then(setDatos)
        .catch((error) => {
          alFallar(error)
          setDatos((d) => d ?? {})
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    dependencias,
  )
  useEffect(() => {
    recargar()
  }, [recargar])
  return [datos, recargar, setDatos]
}

export function Titulo({ children, bajada }) {
  return (
    <div className="mb-8">
      <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] text-acento">{children}</h1>
      {bajada && <p className="mt-2 max-w-2xl text-lg text-tinta-2">{bajada}</p>}
    </div>
  )
}

/** Contenedor de tabla: en pantallas angostas la tabla se desplaza dentro de él, no la página. */
export function Tabla({ children, etiqueta }) {
  return (
    <div
      className="overflow-x-auto rounded-[1.25rem] border border-linea bg-hoja"
      role="region"
      aria-label={etiqueta}
      tabIndex={0}
    >
      <table className="w-full min-w-[44rem] text-left text-[0.9375rem]">{children}</table>
    </div>
  )
}

export const th = 'px-4 py-3 text-sm font-semibold text-tinta-2'
export const td = 'border-t border-linea px-4 py-3 align-top'

export function Cargando() {
  return <p className="py-16 text-center text-tinta-2">Cargando…</p>
}

export function Selector({ etiqueta, valor, alCambiar, opciones }) {
  return (
    <label className="flex flex-col gap-1.5 text-[0.9375rem] font-medium">
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        className="h-11 cursor-pointer rounded-xl border border-linea-fuerte bg-hoja px-3 text-base text-carbon outline-none focus:border-acento focus:ring-3 focus:ring-acento/12"
      >
        {opciones.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}
