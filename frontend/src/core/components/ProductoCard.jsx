import { useCart } from '../cart/CartContext'
import { formatoSoles, moduloPorTipo } from '../config/modulos'

/**
 * Tarjeta de producto común a los 6 módulos. Recibe una fila de v_catalogo_portal
 * (tipo_item, id_item, nombre, precio, imagen, id_emprendedor, nombre_emprendimiento).
 */
export default function ProductoCard({ item, extras, detalle }) {
  const { agregar } = useCart()
  const modulo = moduloPorTipo(item.tipo_item)

  const alAgregar = () =>
    agregar({
      tipo: item.tipo_item,
      id: item.id_item,
      nombre: item.nombre,
      precio: Number(item.precio),
      imagen: item.imagen,
      id_emprendedor: item.id_emprendedor,
      emprendimiento: item.nombre_emprendimiento,
      extras,
      detalle,
    })

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: `${modulo?.color}22` }}>
        {item.imagen ? (
          <img src={item.imagen} alt={item.nombre} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <span className="grid h-full place-items-center text-6xl" aria-hidden>{modulo?.emoji}</span>
        )}
        <span className="absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-extrabold text-white" style={{ backgroundColor: modulo?.color }}>
          {modulo?.codigo} · {modulo?.nombre}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold leading-snug">{item.nombre}</h3>
        <p className="text-sm text-stone-500">por {item.nombre_emprendimiento}</p>
        <p className="mt-auto pt-3 text-2xl font-extrabold text-terracota-700">{formatoSoles(item.precio)}</p>
        <button
          type="button"
          onClick={alAgregar}
          className="mt-3 rounded-xl bg-maiz-400 py-2.5 font-extrabold text-terracota-900 hover:bg-maiz-500"
        >
          Agregar al carrito
        </button>
      </div>
    </article>
  )
}
