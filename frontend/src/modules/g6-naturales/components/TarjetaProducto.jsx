import { Link } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { formatoSoles } from '../../../core/config/modulos'
import { VERDE } from './Ui'

/**
 * Tarjeta del catálogo G6. Misma apariencia que la del núcleo, pero la foto y el nombre ABREN la ficha
 * del producto (la tarjeta del núcleo solo agrega al carrito) y hay un botón claro «Ver detalles».
 * Recibe una fila de /api/g6/catalogo (misma forma que v_catalogo_portal).
 */
export default function TarjetaProducto({ item }) {
  const { agregar } = useCart()
  const ruta = `/productos-naturales/producto/${item.id_item}`

  const alAgregar = () =>
    agregar({
      tipo: item.tipo_item, id: item.id_item, nombre: item.nombre, precio: Number(item.precio), imagen: item.imagen,
      id_emprendedor: item.id_emprendedor, emprendimiento: item.nombre_emprendimiento,
    })

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200">
      <Link to={ruta} aria-label={`Ver ${item.nombre}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-100">
        {item.imagen ? <img src={item.imagen} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-6xl" aria-hidden>🌿</span>}
        {item.categoria && <span className="absolute left-3 top-3 rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ backgroundColor: VERDE }}>{item.categoria}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-xl font-extrabold leading-snug"><Link to={ruta} className="hover:underline">{item.nombre}</Link></h3>
        <p className="text-base text-stone-600">{item.presentacion ? `${item.presentacion} · ` : ''}por {item.nombre_emprendimiento}</p>
        <p className="mt-auto pt-3 text-3xl font-extrabold text-terracota-700">{formatoSoles(item.precio)}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link to={ruta} className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-stone-300 text-lg font-extrabold hover:border-stone-500">Ver detalles</Link>
          <button type="button" onClick={alAgregar} className="min-h-12 rounded-xl bg-maiz-400 text-lg font-extrabold text-terracota-900 hover:bg-maiz-500">Agregar</button>
        </div>
      </div>
    </article>
  )
}
