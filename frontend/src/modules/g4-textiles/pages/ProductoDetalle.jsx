import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { formatoSoles } from '../../../core/config/modulos'
import '../g4-textiles.css'
import { obtenerDetalle } from '../services/api'

const ILUSTRACION_POR_DEFECTO = '/g4/productos/manta.svg'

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

  if (error) return <p role="alert" className="g4t mx-auto max-w-3xl p-8 font-semibold text-[var(--g4-oxido)]">{error}</p>
  if (!datos) return <p className="g4t p-10 text-center text-lg">Cargando...</p>

  const { item, resumen, imagenes, variantes, materiales, emprendedor } = datos
  const variante = variantes.find((v) => v.id_variante === varianteId)
  const precio = Number(item.precio_base) + Number(variante?.precio_adicional || 0)
  const faltaElegir = variantes.length > 0 && !varianteId
  const imagenPrincipal = imagenes[0]?.url_imagen || ILUSTRACION_POR_DEFECTO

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
    <div className="g4t g4t-fondo min-h-[70vh] px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Ruta" className="mb-5 text-sm text-[var(--g4-600)]">
          <Link to="/textiles" className="underline-offset-4 hover:underline">Textiles y Cuero</Link> / {item.nombre}
        </nav>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="aspect-square overflow-hidden rounded-[22px] bg-[var(--g4-arena-100)] shadow-[var(--g4-sombra)]">
              <img src={imagenPrincipal} alt={imagenes[0]?.texto_alternativo || item.nombre} className="h-full w-full object-cover" />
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
            {item.fibra && <p className="g4t-titulo text-sm uppercase tracking-wide text-[var(--g4-oxido)]">{item.fibra}</p>}
            <h1 className="text-3xl font-extrabold">{item.nombre}</h1>
            <p className="g4t-titulo mt-2 text-2xl font-extrabold text-[var(--g4-oxido)]">{formatoSoles(precio)}</p>

            {item.descripcion && <p className="mt-4 text-[var(--g4-700)]">{item.descripcion}</p>}

            {materiales?.length > 0 && (
              <p className="mt-3 text-sm text-[var(--g4-700)]">
                <strong>Materiales:</strong> {materiales.map((m) => m.nombre).join(', ')}
              </p>
            )}
            {item.cuidados && <p className="mt-1 text-sm text-[var(--g4-700)]"><strong>Cuidados:</strong> {item.cuidados}</p>}

            {variantes.length > 0 && (
              <fieldset className="mt-5">
                <legend className="g4t-label">Elige talla / color</legend>
                <div className="flex flex-wrap gap-2">
                  {variantes.map((v) => {
                    const etiqueta = [v.talla?.codigo, v.color?.nombre].filter(Boolean).join(' · ') || 'Única'
                    const agotado = v.stock <= 0
                    const activa = varianteId === v.id_variante
                    return (
                      <button
                        key={v.id_variante}
                        type="button"
                        disabled={agotado}
                        onClick={() => setVarianteId(v.id_variante)}
                        className="rounded-full border-2 px-4 py-2 text-sm font-semibold transition"
                        style={{
                          borderColor: activa ? 'var(--g4-800)' : 'var(--g4-arena-200)',
                          background: activa ? 'var(--g4-800)' : '#fff',
                          color: activa ? '#fff' : 'var(--g4-800)',
                          opacity: agotado ? 0.4 : 1,
                          textDecoration: agotado ? 'line-through' : 'none',
                          cursor: agotado ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {etiqueta}{agotado ? ' (agotado)' : ''}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-5 flex items-center gap-3">
              <label htmlFor="cantidad" className="g4t-label mb-0">Cantidad</label>
              <input
                id="cantidad"
                type="number"
                min={1}
                max={99}
                value={cantidad}
                onChange={(e) => setCantidad(Math.min(99, Math.max(1, Number(e.target.value) || 1)))}
                className="g4t-input w-20"
              />
            </div>

            <button type="button" onClick={alAgregar} disabled={faltaElegir} className="g4t-boton mt-4 w-full justify-center">
              {faltaElegir ? 'Elige una opción primero' : agregado ? 'Agregado ✓ — agregar otra vez' : 'Agregar al carrito'}
            </button>

            {emprendedor && (
              <p className="mt-6 border-t pt-4 text-sm" style={{ borderColor: 'var(--g4-arena-200)', color: 'var(--g4-700)' }}>
                Hecho por <strong style={{ color: 'var(--g4-oxido)' }}>{emprendedor.nombre_emprendimiento}</strong>
                {emprendedor.calificacion_promedio && (
                  <> · ⭐ {emprendedor.calificacion_promedio} ({emprendedor.total_comentarios})</>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
