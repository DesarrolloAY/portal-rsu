import { useEffect, useState } from 'react'
import OllaVapor from '../components/OllaVapor'
import { Link, useParams } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { formatoSoles } from '../../../core/config/modulos'
import { Aviso, Cargando, claseBoton, claseInput, useCarga } from '../components/ui'
import { g2 } from '../services/api'

/** /gastronomia/plato/:id — detalle con fotos, ingredientes y observación para el pedido. */
export default function Plato() {
  const { id } = useParams()
  const { datos, cargando, error } = useCarga(() => g2.plato(id), [id])
  const { agregar } = useCart()
  const [foto, setFoto] = useState(0)
  const [cantidad, setCantidad] = useState(1)
  const [observacion, setObservacion] = useState('')
  const [agregado, setAgregado] = useState(0) // contador: cada clic reinicia la confirmación

  useEffect(() => {
    if (!agregado) return
    const t = setTimeout(() => setAgregado(0), 2200)
    return () => clearTimeout(t)
  }, [agregado])

  // Al pasar a otro plato ("Más de..."), vuelve a la primera foto y cantidad 1.
  useEffect(() => {
    setFoto(0)
    setCantidad(1)
    setObservacion('')
    setAgregado(0)
  }, [id])

  if (cargando) return <Cargando />
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Aviso>{error}</Aviso>
        <Link to="/gastronomia" className="mt-4 inline-block font-bold underline">← Volver a Gastronomía</Link>
      </div>
    )
  }

  const { item, resumen, imagenes, emprendedor, otros } = datos
  const obs = observacion.trim()
  const fotoActual = imagenes[foto] || imagenes[0]

  const alAgregar = () => {
    setAgregado((n) => n + 1)
    agregar(
      {
        tipo: resumen.tipo_item,
        id: resumen.id_item,
        nombre: resumen.nombre,
        precio: Number(resumen.precio),
        imagen: resumen.imagen,
        id_emprendedor: resumen.id_emprendedor,
        emprendimiento: resumen.nombre_emprendimiento,
        extras: obs ? { observacion: obs } : {},
        detalle: obs || undefined,
      },
      cantidad,
    )
  }

  return (
    <div className="g2-pagina mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Ruta" className="mb-4 text-sm text-stone-600">
        <Link to="/" className="underline">Inicio</Link> / <Link to="/gastronomia" className="underline">Gastronomía</Link> / {item.nombre}
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-maiz-300/40">
            {fotoActual ? (
              <img key={fotoActual.url_imagen} src={fotoActual.url_imagen} alt={fotoActual.texto_alternativo} className="g2-foto h-full w-full object-cover" />
            ) : (
              <span className="grid h-full place-items-center text-terracota-600">
                <OllaVapor className="h-40 w-40" />
              </span>
            )}
          </div>
          {imagenes.length > 1 && (
            <div className="mt-3 flex gap-2">
              {imagenes.map((img, i) => (
                <button
                  key={img.url_imagen}
                  type="button"
                  onClick={() => setFoto(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-pressed={i === foto}
                  className={`h-16 w-20 overflow-hidden rounded-xl ring-2 transition-[box-shadow,opacity] duration-200 ${i === foto ? 'ring-terracota-700' : 'opacity-75 ring-transparent hover:opacity-100'}`}
                >
                  <img src={img.url_imagen} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-display text-4xl font-extrabold text-balance">{item.nombre}</h1>
          <p className="mt-3 text-3xl font-extrabold text-terracota-700">
            {formatoSoles(item.precio)} {item.porcion && <span className="text-lg font-semibold text-stone-500">· {item.porcion}</span>}
          </p>

          <ul className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
            {item.categoria && (
              <li>
                <Link to={`/gastronomia?categoria=${item.categoria.slug}`} className="inline-block rounded-full bg-terracota-50 px-3 py-1 text-terracota-700 ring-1 ring-terracota-100 transition-colors hover:bg-terracota-100">
                  {item.categoria.nombre}
                </Link>
              </li>
            )}
            <li className={`rounded-full px-3 py-1 ${item.disponible_hoy ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`}>
              {item.disponible_hoy ? 'Disponible hoy' : 'Solo por encargo'}
            </li>
            {item.anticipacion_horas > 0 && (
              <li className="rounded-full bg-sky-100 px-3 py-1 text-sky-900">Pedir con {item.anticipacion_horas} h de anticipación</li>
            )}
          </ul>

          {item.descripcion && <p className="mt-4 whitespace-pre-line text-lg">{item.descripcion}</p>}

          {item.ingredientes?.length > 0 && (
            <section className="mt-5">
              <h2 className="font-extrabold">Ingredientes</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {item.ingredientes.map((ing) => (
                  <li key={ing.id_ingrediente} className={`rounded-full px-3 py-1 ring-1 ${ing.es_alergeno ? 'bg-red-50 font-bold text-red-800 ring-red-200' : 'bg-white ring-stone-200'}`}>
                    {ing.nombre}{ing.es_alergeno ? ' (alérgeno)' : ''}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-6 space-y-3 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
            <label className="block">
              <span className="font-bold">Indicación para la cocinera (opcional)</span>
              <input
                value={observacion}
                maxLength={255}
                onChange={(e) => setObservacion(e.target.value)}
                placeholder="Ej.: sin ají, para recoger a las 13:00"
                className={`${claseInput} mt-1`}
              />
            </label>
            <div className="flex items-center gap-3">
              <span className="font-bold">Cantidad</span>
              <button type="button" disabled={cantidad <= 1} className="h-11 w-11 rounded-xl bg-stone-100 text-2xl font-bold transition-[color,background-color,opacity] duration-150 hover:bg-stone-200 active:translate-y-px disabled:opacity-40" onClick={() => setCantidad((c) => Math.max(1, c - 1))} aria-label="Quitar uno">−</button>
              <span className="w-8 text-center text-xl font-extrabold tabular-nums" aria-live="polite">
                <span key={cantidad} className="g2-tic">{cantidad}</span>
              </span>
              <button type="button" disabled={cantidad >= 99} className="h-11 w-11 rounded-xl bg-stone-100 text-2xl font-bold transition-[color,background-color,opacity] duration-150 hover:bg-stone-200 active:translate-y-px disabled:opacity-40" onClick={() => setCantidad((c) => Math.min(99, c + 1))} aria-label="Agregar uno">+</button>
            </div>
            <button
              type="button"
              onClick={alAgregar}
              className={`w-full rounded-xl py-3 text-lg font-extrabold transition-colors duration-200 active:translate-y-px ${
                agregado ? 'bg-green-700 text-white' : 'bg-maiz-400 text-terracota-900 hover:bg-maiz-500'
              }`}
            >
              <span key={agregado} className={agregado ? 'g2-tic' : undefined}>
                {agregado ? 'Agregado al carrito · agregar otro' : `Agregar al carrito · ${formatoSoles(item.precio * cantidad)}`}
              </span>
            </button>
            <p className="sr-only" role="status">{agregado ? `${item.nombre} agregado al carrito.` : ''}</p>
            <p className="text-sm text-stone-500">El pedido se envía por WhatsApp; el pago y la entrega se coordinan con la cocinera.</p>
          </div>

          {emprendedor && (
            <Link to={`/gastronomia/cocinera/${emprendedor.slug}`} className="mt-5 flex items-center gap-3 rounded-2xl p-3 hover:bg-white">
              {emprendedor.foto_perfil ? (
                <img src={emprendedor.foto_perfil} alt="" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-full bg-maiz-300 text-xl font-extrabold" aria-hidden>{emprendedor.nombre_publico[0]}</span>
              )}
              <span>
                <span className="block text-sm text-stone-500">Preparado por</span>
                <span className="block font-extrabold">{emprendedor.nombre_emprendimiento} · {emprendedor.nombre_publico}</span>
              </span>
            </Link>
          )}
        </div>
      </div>

      {otros?.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-2xl font-extrabold">Más de {resumen.nombre_emprendimiento}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {otros.map((o) => (
              <Link key={o.id_item} to={`/gastronomia/plato/${o.id_item}`} className="overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200 hover:shadow-md">
                <div className="aspect-[4/3] bg-maiz-300/40">
                  {o.imagen && <img src={o.imagen} alt="" className="h-full w-full object-cover" loading="lazy" />}
                </div>
                <p className="p-3 font-bold">{o.nombre} · <span className="text-terracota-700">{formatoSoles(o.precio)}</span></p>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="mt-8">
        <button type="button" className={claseBoton} onClick={() => window.history.back()}>← Volver</button>
      </div>
    </div>
  )
}
