import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { g1, RAIZ, soles } from '../api'
import Carrusel from '../componentes/Carrusel'
import Icono from '../componentes/Icono'
import ProductoCardG1, { itemCarrito } from '../componentes/ProductoCardG1'
import { Avatar, Aviso, Cargando, useDatos } from '../componentes/Ui'

/** Detalle de la pieza: fotos, precio, historia cultural, técnica, materiales y su artesano. */
export default function ProductoDetalle() {
  const { id } = useParams()
  const { agregar, setAbierto } = useCart()
  const [cantidad, setCantidad] = useState(1)
  const { datos, error, cargando } = useDatos(() => g1(`/catalogo/${id}`), [id])

  if (cargando) return <div className="pagina"><Cargando /></div>
  if (error) {
    return (
      <div className="pagina">
        <Aviso tipo="error">{error.status === 404 ? 'Esta pieza ya no está disponible.' : error.message}</Aviso>
        <Link to={RAIZ} className="boton boton-secundario">Volver al marketplace</Link>
      </div>
    )
  }

  const { resumen, detalle, imagenes, emprendedor, materiales, mas_del_artesano: mas } = datos
  const aPedido = Number(detalle?.hecho_a_pedido) === 1
  const stock = Number(detalle?.stock ?? 0)
  const maximo = aPedido ? 99 : Math.max(1, Math.min(99, stock))

  const alAgregar = () => {
    agregar(itemCarrito(resumen), cantidad)
    setAbierto(true)
  }

  return (
    <div className="pagina">
      <Link to={RAIZ} className="volver"><Icono nombre="izquierda" /> Volver al marketplace</Link>

      <div className="detalle">
        <div className="detalle-media"><Carrusel imagenes={imagenes} nombre={resumen.nombre} /></div>

        <div className="detalle-info">
          <h1>{resumen.nombre}</h1>
          <p className="precio precio-grande" style={{ margin: 0 }}>{soles(resumen.precio)}</p>
          {detalle?.categoria && (
            <div className="dato-fila"><Icono nombre="etiqueta" /> {detalle.categoria}</div>
          )}
          {detalle?.tecnica && <div className="dato-fila"><Icono nombre="herramienta" /> Técnica: {detalle.tecnica}</div>}
          <div className="dato-fila">
            <Icono nombre="caja" />
            {aPedido ? 'Se hace a pedido: el artesano le dirá el plazo.' : stock > 0 ? `${stock} disponible(s)` : 'Consulte disponibilidad'}
          </div>

          <div className="cantidad" aria-label="Cantidad">
            <button type="button" onClick={() => setCantidad((c) => Math.max(1, c - 1))} aria-label="Quitar uno">−</button>
            <output aria-live="polite">{cantidad}</output>
            <button type="button" onClick={() => setCantidad((c) => Math.min(maximo, c + 1))} aria-label="Agregar uno">+</button>
          </div>

          <div className="botones">
            <button type="button" className="boton boton-ancho" onClick={alAgregar}>
              <Icono nombre="bolsa" /> Agregar al carrito
            </button>
          </div>
          <p className="texto-2" style={{ fontSize: '0.95rem' }}>
            Desde el carrito envía su pedido por WhatsApp al artesano. El pago y la entrega se acuerdan directamente con él.
          </p>

          {resumen.descripcion && (
            <>
              <hr className="separador" />
              <h2>Detalles</h2>
              <p className="texto-largo">{resumen.descripcion}</p>
            </>
          )}
          {materiales?.length > 0 && (
            <>
              <h3>Materiales</h3>
              <div className="chips-materiales">{materiales.map((m) => <span key={m} className="chip-dato">{m}</span>)}</div>
            </>
          )}

          {emprendedor && (
            <>
              <hr className="separador" />
              <h2>Quién la hizo</h2>
              <Link to={`${RAIZ}/artesanos/${emprendedor.slug}`} className="vendedor">
                <Avatar foto={emprendedor.foto_perfil} nombre={emprendedor.nombre_publico} className="avatar avatar-mediano" />
                <span>
                  <strong style={{ display: 'block' }}>{emprendedor.nombre_publico}</strong>
                  <span className="texto-2">{emprendedor.nombre_emprendimiento}</span>
                </span>
              </Link>
            </>
          )}
        </div>
      </div>

      {detalle?.historia_cultural && (
        <section className="tarjeta" style={{ marginTop: '1.25rem' }}>
          <h2>La historia detrás de esta pieza</h2>
          <p className="texto-largo" style={{ marginBottom: 0 }}>{detalle.historia_cultural}</p>
        </section>
      )}

      {mas?.length > 0 && (
        <section style={{ marginTop: '1.5rem' }}>
          <h2>Más piezas de {emprendedor?.nombre_publico}</h2>
          <div className="cuadricula">{mas.map((p) => <ProductoCardG1 key={p.id_item} producto={p} />)}</div>
        </section>
      )}
    </div>
  )
}
