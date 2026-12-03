import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Cargando, ErrorCarga, SelloRSU, useCarga } from '../components/comunes'
import FormConsulta from '../components/FormConsulta'
import FormSolicitud from '../components/FormSolicitud'
import { disponible, g5, perfilDe, portada, quedanPocas, soles, tope, TIPOS, TIPOS_RESERVA } from '../lib'

function Disponibilidad({ item }) {
  if (!disponible(item)) return <p className="g5-estado-no">Agotado temporalmente</p>
  if (item.controla_stock && tope(item) === 1) return <p className="g5-estado-si">Pieza Única - En Stock</p>
  if (quedanPocas(item)) return <p className="g5-estado-si">Quedan {tope(item)}</p>
  return null
}

function TarjetaItem({ item, cantidad, alCambiar, esEspacio }) {
  const foto = portada(item)
  const hay = disponible(item)
  const max = tope(item)
  return (
    <li className={`g5-tarjeta flex flex-col overflow-hidden ${cantidad ? 'ring-2 ring-[var(--g5-bosque)]' : ''}`}>
      {foto ? (
        <img src={foto.url_imagen} alt={foto.texto_alternativo} loading="lazy" className={`aspect-[4/3] w-full object-cover ${hay ? '' : 'grayscale'}`} />
      ) : (
        <div className="aspect-[4/3] w-full bg-[var(--g5-bosque-suave)]" aria-hidden="true" />
      )}
      <div className="flex flex-1 flex-col p-5">
        <Disponibilidad item={item} />
        <h3 className="font-display mt-1 text-2xl leading-tight">{item.titulo}</h3>
        <p className="g5-acento mt-1 text-lg font-bold tabular-nums">
          {Number(item.precio_referencial) > 0 ? soles(item.precio_referencial) : 'Sin costo'}{' '}
          <span className="g5-tinta-2 text-base font-normal">por {item.unidad_medida}</span>
        </p>
        <p className="mt-2">{item.descripcion}</p>
        {item.detalles_adicionales && <p className="g5-tinta-2 mt-2 text-sm">{item.detalles_adicionales}</p>}
        {item.anticipacion_minima_horas > 0 && (
          <p className="g5-tinta-2 mt-2 text-sm">Pídelo con {item.anticipacion_minima_horas} horas de anticipación.</p>
        )}
        <div className="mt-auto pt-4">
          {hay &&
            (esEspacio ? (
              <button type="button" aria-pressed={cantidad > 0} className="g5-pildora w-full" onClick={() => alCambiar(cantidad ? 0 : 1)}>
                {cantidad ? 'Elegido' : 'Elegir este espacio'}
              </button>
            ) : cantidad ? (
              <div className="flex items-center justify-between gap-3">
                <button type="button" className="g5-boton-sec size-11 !p-0 text-xl" onClick={() => alCambiar(cantidad - 1)} aria-label={`Quitar uno de ${item.titulo}`}>−</button>
                <span className="text-lg font-bold tabular-nums" aria-live="polite">{cantidad}</span>
                <button type="button" className="g5-boton-sec size-11 !p-0 text-xl" disabled={cantidad >= max} onClick={() => alCambiar(cantidad + 1)} aria-label={`Agregar uno de ${item.titulo}`}>+</button>
              </div>
            ) : (
              <button type="button" className="g5-boton-sec w-full" onClick={() => alCambiar(1)}>Agregar</button>
            ))}
        </div>
      </div>
    </li>
  )
}

/** Página pública de un emprendedor: su oferta, el formulario de reserva o pedido y las dudas. */
export default function Emprendedor() {
  const { slug } = useParams()
  const [elegidos, setElegidos] = useState({})
  const { datos, error, cargando, recargar } = useCarga(
    async (signal) => {
      const [e, c] = await Promise.all([g5('/emprendedores', { signal }), g5('/catalogo', { signal })])
      const emprendedor = e.emprendedores.find((x) => x.slug === slug)
      return { emprendedor, catalogo: c.catalogo.filter((i) => i.id_emprendedor === emprendedor?.id_emprendedor) }
    },
    [slug],
  )

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} reintentar={recargar} />
  if (!datos.emprendedor) {
    return (
      <div className="mx-auto max-w-lg p-10 text-center">
        <p className="mb-4 text-lg">No encontramos a este emprendedor.</p>
        <Link to="/experiencias" className="g5-boton">Ver todos</Link>
      </div>
    )
  }

  const { emprendedor, catalogo } = datos
  const p = perfilDe(emprendedor)
  const esReserva = p.tipo_operacion === 'reserva_quinta'
  // Cada emprendimiento muestra lo que corresponde a su tipo de solicitud.
  const ofrecidos = catalogo.filter((i) => TIPOS_RESERVA.includes(i.tipo_item) === esReserva)
  const verificado = ofrecidos.length > 0 && ofrecidos.every((i) => i.verificado_rsu)
  const grupos = Object.keys(TIPOS).filter((t) => ofrecidos.some((i) => i.tipo_item === t))
  const foto = ofrecidos.map(portada).find(Boolean)

  const cambiar = (item, cantidad) =>
    setElegidos((prev) => {
      const sig = { ...prev }
      // Solo se elige un espacio por visita.
      if (item.tipo_item === 'espacio_recreacional') {
        ofrecidos.filter((i) => i.tipo_item === 'espacio_recreacional').forEach((i) => delete sig[i.id_catalogo])
      }
      if (cantidad > 0) sig[item.id_catalogo] = cantidad
      else delete sig[item.id_catalogo]
      return sig
    })

  const lineas = ofrecidos.filter((i) => elegidos[i.id_catalogo]).map((item) => ({ item, cantidad: elegidos[item.id_catalogo] }))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to="/experiencias" className="g5-tinta-2 font-semibold underline-offset-4 hover:underline">← Experiencias Vivas Cusco</Link>

      <header className="mt-6 grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          {verificado && <SelloRSU className="mb-3" />}
          <h1 className="font-display text-[clamp(2.25rem,5.5vw,3.5rem)] leading-[1.05]">{emprendedor.nombre_emprendimiento}</h1>
          <p className="g5-acento mt-2 text-xl font-bold">{emprendedor.nombre_publico}</p>
          {emprendedor.historia && <p className="mt-4 text-lg">{emprendedor.historia}</p>}
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-lg">
            <dt className="g5-tinta-2">Dónde</dt>
            <dd>
              {p.direccion}
              {p.mapa && (
                <> · <a href={p.mapa} target="_blank" rel="noopener noreferrer" className="g5-acento font-semibold underline">Ver mapa</a></>
              )}
            </dd>
            <dt className="g5-tinta-2">Horario</dt>
            <dd>{p.horario}</dd>
          </dl>
        </div>
        {foto && <img src={foto.url_imagen} alt={foto.texto_alternativo} className="aspect-[4/3] w-full rounded-[1.5rem] object-cover" />}
      </header>

      <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
        <section aria-labelledby="oferta">
          <h2 id="oferta" className="font-display text-3xl">{esReserva ? 'Carta y espacios' : 'Productos'}</h2>
          <p className="g5-tinta-2 mt-1 text-lg">
            {esReserva ? 'Elige un espacio y, si quieres, adelanta tus platos.' : 'Elige lo que quieres y coordinamos la entrega.'}
          </p>
          {grupos.map((t) => (
            <div key={t} className="mt-8">
              <h3 className="mb-4 text-xl font-bold">{TIPOS[t]}</h3>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {ofrecidos.filter((i) => i.tipo_item === t).map((item) => (
                  <TarjetaItem
                    key={item.id_catalogo}
                    item={item}
                    esEspacio={t === 'espacio_recreacional'}
                    cantidad={elegidos[item.id_catalogo] || 0}
                    alCambiar={(n) => cambiar(item, n)}
                  />
                ))}
              </ul>
            </div>
          ))}
          {!ofrecidos.length && <p className="g5-tinta-2 mt-6 text-lg">Todavía no hay nada publicado.</p>}
        </section>

        <aside className="space-y-8 lg:sticky lg:top-24">
          <FormSolicitud emprendedor={emprendedor} perfil={p} lineas={lineas} alEnviar={() => setElegidos({})} />
          <FormConsulta emprendedor={emprendedor} />
        </aside>
      </div>
    </div>
  )
}
