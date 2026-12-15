import { Link } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { RAIZ, soles } from '../api'
import Icono from './Icono'
import { Foto } from './Ui'

/**
 * Tarjeta de producto del módulo. Recibe una fila de /api/g1/catalogo (v_catalogo_portal).
 * El botón usa el carrito del núcleo: el pedido sale por WhatsApp desde el carrito del portal.
 */
export function itemCarrito(p) {
  return {
    tipo: 'art_producto',
    id: p.id_item,
    nombre: p.nombre,
    precio: Number(p.precio),
    imagen: p.imagen,
    id_emprendedor: p.id_emprendedor,
    emprendimiento: p.nombre_emprendimiento,
  }
}

export default function ProductoCardG1({ producto: p }) {
  const { agregar } = useCart()

  return (
    <article className="producto-card">
      <Link to={`${RAIZ}/producto/${p.id_item}`} className="enlace">
        <div className="foto">
          {Number(p.hecho_a_pedido) === 1 && <span className="etiqueta-estado estado-amarillo etiqueta-foto">Hecho a pedido</span>}
          <Foto src={p.imagen} alt={p.nombre} />
        </div>
        <div className="cuerpo">
          <span className="precio">{soles(p.precio)}</span>
          <span className="nombre">{p.nombre}</span>
          <span className="meta">{p.nombre_emprendimiento}</span>
        </div>
      </Link>
      <button type="button" className="boton boton-maiz agregar" onClick={() => agregar(itemCarrito(p))}>
        <Icono nombre="bolsa" /> Agregar al carrito
      </button>
    </article>
  )
}
