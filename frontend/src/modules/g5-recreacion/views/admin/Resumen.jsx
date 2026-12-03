import { ArrowRight } from '../../vendor/iconos'
import { apiAdmin } from '../../lib/api'
import { soles } from '../../lib/format'
import { Cargando, Tabla, td, th, Titulo, useDatos } from './comunes'

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

/** Lo que necesita atención hoy y cómo va cada emprendedor. */
export default function Resumen({ alFallar, irA }) {
  const [datos] = useDatos(apiAdmin.resumen, alFallar)
  if (!datos) return <Cargando />
  const { totales = {}, emprendedores = [] } = datos

  const pendientes = [
    totales.pendientes > 0 && {
      texto: `${plural(totales.pendientes, 'solicitud espera', 'solicitudes esperan')} respuesta de su emprendedor`,
      accion: ['Ver solicitudes', 'solicitudes'],
    },
    totales.sin_rsu > 0 && {
      texto: `${plural(totales.sin_rsu, 'ítem publicado no tiene', 'ítems publicados no tienen')} el sello RSU verificado`,
      accion: ['Revisar catálogo', 'catalogo'],
    },
    totales.borradores > 0 && {
      texto: `${plural(totales.borradores, 'ítem está', 'ítems están')} en borrador, sin publicar`,
      accion: ['Revisar catálogo', 'catalogo'],
    },
    totales.dudas_sin_responder > 0 && {
      texto: `${plural(totales.dudas_sin_responder, 'duda de visitante sigue', 'dudas de visitantes siguen')} sin responder`,
    },
  ].filter(Boolean)

  return (
    <>
      <Titulo
        bajada={`${plural(totales.aceptadas ?? 0, 'solicitud aceptada', 'solicitudes aceptadas')} por ${soles(totales.monto_aceptado)} en total.`}
      >
        Resumen
      </Titulo>

      <section aria-labelledby="por-atender" className="rounded-[1.5rem] bg-crema p-6 sm:p-8">
        <h2 id="por-atender" className="text-[1.75rem] text-carbon">
          Por atender
        </h2>
        {pendientes.length ? (
          <ul className="mt-4 divide-y divide-linea">
            {pendientes.map((p) => (
              <li key={p.texto} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="text-lg">{p.texto}</span>
                {p.accion && (
                  <button
                    type="button"
                    onClick={() => irA(p.accion[1])}
                    className="enlace-dibujado inline-flex cursor-pointer items-center gap-1.5 font-semibold text-acento-oscuro"
                  >
                    {p.accion[0]} <ArrowRight className="size-4" strokeWidth={2.25} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-lg text-tinta-2">Todo al día. No hay nada esperando.</p>
        )}
      </section>

      <h2 className="mt-14 mb-4 text-[1.75rem] text-carbon">Por emprendedor</h2>
      <Tabla etiqueta="Resumen por emprendedor">
        <thead>
          <tr>
            <th className={th}>Emprendedor</th>
            <th className={`${th} text-right`}>Publicados</th>
            <th className={`${th} text-right`}>Agotados</th>
            <th className={`${th} text-right`}>Por responder</th>
            <th className={`${th} text-right`}>Aceptadas</th>
            <th className={`${th} text-right`}>Monto aceptado</th>
            <th className={`${th} text-right`}>Dudas sin responder</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {emprendedores.map((e) => (
            <tr key={e.id}>
              <td className={td}>
                <span className="font-semibold">{e.nombre}</span>
                {!e.activo && <span className="ml-2 text-sm text-tinta-3">Desactivado</span>}
              </td>
              <td className={`${td} text-right`}>
                {e.publicados}
                {e.sin_rsu > 0 && <span className="block text-sm text-aviso">{e.sin_rsu} sin RSU</span>}
              </td>
              <td className={`${td} text-right`}>{e.agotados}</td>
              <td className={`${td} text-right ${e.pendientes ? 'font-semibold text-aviso' : ''}`}>
                {e.pendientes}
              </td>
              <td className={`${td} text-right`}>{e.aceptadas}</td>
              <td className={`${td} text-right`}>{soles(e.monto_aceptado)}</td>
              <td className={`${td} text-right ${e.dudas_sin_responder ? 'font-semibold text-aviso' : ''}`}>
                {e.dudas_sin_responder}
              </td>
            </tr>
          ))}
        </tbody>
      </Tabla>
    </>
  )
}
