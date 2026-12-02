import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { formatoSoles } from '../../../core/config/modulos'
import { obtenerDetalle } from '../services/api'

/**
 * Detalle público de una prenda: elige talla/color (si tiene variantes) antes de
 * agregarla al carrito. El precio y la disponibilidad reales los valida el backend
 * al enviar el pedido por WhatsApp; aquí solo mostramos lo que ya vino de la API.
 */
export default function ProductoDetalle() {
  const { id } = useParams()
  const { agregar } = useCart()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [varianteId, setVarianteId] = useState(null)
  const [cantidad, setCantidad] = useState(1)
  const [agregado, setAgregado] = useState(false)

  useEffect(() => {
    setDatos(null)
    setError('')
    setVarianteId(null)
    setAgregado(false)
    obtenerDetalle(id)
      .then((d) => {
        setDatos(d)
        if (d.variantes?.length === 1) setVarianteId(d.variantes[0].id_variante)
      })
      .catch((e) => setError(e.message))
  }, [id])

  if (error) return <p role="alert" className="mx-auto max-w-3xl p-8 font-semibold text-terracota-700">{error}</p>
  if (!datos) return <p className="p-10 text-center text-lg">Cargando...</p>

  const { item, resumen, imagenes, variantes, materiales, emprendedor } = datos
  const variante = variantes.find((v) => v.id_variante === varianteId)
  const precio = Number(item.precio_base) + Number(variante?.precio_adicional || 0)
  const faltaElegir = variantes.length > 0 && !varianteId

  const alAgregar = () => {
    agregar({
      tipo: 'tex_producto',
      id: item.id_producto,
      nombre: item.nombre,
      precio,
      imagen: resumen.imagen,
      id_emprendedor: resumen.id_emprendedor,
      emprendimiento: resumen.nombre_emprendimiento,
      extras: variante ? { id_variante: variante.id_variante } : {},
    }, cantidad)
    setAgregado(true)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <nav aria-label="Ruta" className="mb-5 text-sm text-stone-500">
        <Link to="/textiles" className="underline-offset-4 hover:underline">Textiles y Cuero</Link> / {item.nombre}
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl bg-terracota-900/5">
            {imagenes[0] ? (
              <img src={imagenes[0].url_imagen} alt={imagenes[0].texto_alternativo} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-7xl" aria-hidden>🧶</div>
            )}
          </div>
          {imagenes.length > 1 && (
            <div className="mt-3 flex gap-2">
              {imagenes.slice(1).map((img, i) => (
                <img key={i} src={img.url_imagen} alt={img.texto_alternativo} className="h-16 w-16 rounded-xl object-cover" />
              ))}
            </div>
          )}
        </div>

        <div>
          {item.fibra && <p className="text-sm font-bold uppercase tracking-wide text-terracota-700">{item.fibra}</p>}
          <h1 className="font-display text-3xl font-extrabold">{item.nombre}</h1>
          <p className="mt-2 text-2xl font-extrabold text-terracota-700">{formatoSoles(precio)}</p>

          {item.descripcion && <p className="mt-4 text-stone-700">{item.descripcion}</p>}

          {materiales?.length > 0 && (
            <p className="mt-3 text-sm text-stone-600">
              <strong>Materiales:</strong> {materiales.map((m) => m.nombre).join(', ')}
            </p>
          )}
          {item.cuidados && <p className="mt-1 text-sm text-stone-600"><strong>Cuidados:</strong> {item.cuidados}</p>}

          {variantes.length > 0 && (
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-bold">Elige talla / color</legend>
              <div className="flex flex-wrap gap-2">
                {variantes.map((v) => {
                  const etiqueta = [v.talla?.codigo, v.color?.nombre].filter(Boolean).join(' · ') || 'Única'
                  const agotado = v.stock <= 0
                  return (
                    <button
                      key={v.id_variante}
                      type="button"
                      disabled={agotado}
                      onClick={() => setVarianteId(v.id_variante)}
                      className={`rounded-xl border-2 px-4 py-2 text-sm font-semibold transition ${
                        varianteId === v.id_variante
                          ? 'border-terracota-700 bg-terracota-700 text-white'
                          : 'border-stone-300 bg-white hover:border-terracota-400'
                      } ${agotado ? 'cursor-not-allowed opacity-40 line-through' : ''}`}
                    >
                      {etiqueta}{agotado ? ' (agotado)' : ''}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-5 flex items-center gap-3">
            <label htmlFor="cantidad" className="text-sm font-bold">Cantidad</label>
            <input
              id="cantidad"
              type="number"
              min={1}
              max={99}
              value={cantidad}
              onChange={(e) => setCantidad(Math.min(99, Math.max(1, Number(e.target.value) || 1)))}
              className="w-20 rounded-xl border border-stone-300 px-3 py-2"
            />
          </div>

          <button
            type="button"
            onClick={alAgregar}
            disabled={faltaElegir}
            className="mt-4 w-full rounded-xl bg-maiz-400 py-3 font-extrabold text-terracota-900 hover:bg-maiz-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {faltaElegir ? 'Elige una opción primero' : agregado ? 'Agregado ✓ — agregar otra vez' : 'Agregar al carrito'}
          </button>

          {emprendedor && (
            <p className="mt-6 border-t border-stone-200 pt-4 text-sm text-stone-600">
              Hecho por <strong className="text-terracota-700">{emprendedor.nombre_emprendimiento}</strong>
              {emprendedor.calificacion_promedio && (
                <> · ⭐ {emprendedor.calificacion_promedio} ({emprendedor.total_comentarios})</>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
