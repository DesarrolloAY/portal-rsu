import { Link } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { formatoSoles } from '../../../core/config/modulos'

/** Etiqueta de cuándo se puede tener el plato: listo hoy o por encargo con anticipación. */
export function Disponibilidad({ item, className = '' }) {
  const hoy = Number(item.disponible_hoy) === 1
  const horas = Number(item.anticipacion_horas) || 0
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold ${
        hoy ? 'bg-green-800 text-white' : 'bg-crema text-terracota-900 ring-1 ring-terracota-900/15'
      } ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${hoy ? 'bg-green-300' : 'bg-maiz-500'}`} aria-hidden />
      {hoy ? 'Listo hoy' : horas > 0 ? `Por encargo · ${horas} h antes` : 'Por encargo'}
    </span>
  )
}

/**
 * Tarjeta de plato propia de G2 (el carrito sigue siendo el del núcleo: useCart).
 * Toda la tarjeta lleva al detalle; el botón "Añadir" agrega sin salir de la vitrina.
 * destacado: versión horizontal grande para el primer plato de la vitrina.
 */
export default function PlatoCard({ item, destacado = false }) {
  const { agregar } = useCart()
  const url = `/gastronomia/plato/${item.id_item}`

  const alAgregar = () =>
    agregar({
      tipo: item.tipo_item,
      id: item.id_item,
      nombre: item.nombre,
      precio: Number(item.precio),
      imagen: item.imagen,
      id_emprendedor: item.id_emprendedor,
      emprendimiento: item.nombre_emprendimiento,
    })

  return (
    <article
      className={`g2-plato group relative flex w-full overflow-hidden rounded-[2rem] bg-white shadow-[0_10px_30px_-18px_rgb(61_22_13/0.45)] ring-1 ring-terracota-900/10 ${
        destacado ? 'flex-col md:flex-row' : 'flex-col'
      }`}
    >
      <div className={`relative overflow-hidden bg-maiz-300/40 ${destacado ? 'aspect-[4/3] md:aspect-auto md:min-h-[24rem] md:w-3/5' : 'aspect-[4/3]'}`}>
        {item.imagen ? (
          <img src={item.imagen} alt="" loading="lazy" className="g2-plato-foto absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center font-display text-6xl text-terracota-600/40" aria-hidden>
            {item.nombre[0]}
          </span>
        )}
        <Disponibilidad item={item} className="absolute left-4 top-4 shadow-sm" />
      </div>

      <div className={`flex flex-1 flex-col ${destacado ? 'p-6 md:p-8' : 'p-5'}`}>
        {item.categoria && <span className="text-sm font-bold text-terracota-600">{item.categoria}</span>}
        <h3 className={`mt-1 font-display font-extrabold leading-tight text-tinta text-balance ${destacado ? 'text-3xl md:text-4xl' : 'text-2xl'}`}>
          {/* El enlace cubre toda la tarjeta (pseudo-elemento); el botón queda por encima. */}
          <Link to={url} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {item.nombre}
          </Link>
        </h3>
        {item.descripcion && (
          <p className={`mt-2 text-stone-700 ${destacado ? 'line-clamp-4 text-lg' : 'line-clamp-2'}`}>{item.descripcion}</p>
        )}

        <p className="mt-3 flex items-center gap-2 text-sm text-stone-600">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-maiz-300 font-display text-sm font-extrabold text-terracota-900" aria-hidden>
            {item.nombre_emprendimiento[0]}
          </span>
          <span>
            de <strong className="font-bold text-tinta">{item.nombre_emprendimiento}</strong>
          </span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p>
            <span className={`block font-display font-extrabold text-terracota-700 ${destacado ? 'text-4xl' : 'text-3xl'}`}>
              {formatoSoles(item.precio)}
            </span>
            {item.porcion && <span className="text-sm text-stone-600">{item.porcion}</span>}
          </p>
          <button
            type="button"
            onClick={alAgregar}
            className="relative z-10 rounded-2xl bg-maiz-400 px-5 py-3 text-lg font-extrabold text-terracota-900 transition-colors duration-150 hover:bg-maiz-500 active:translate-y-px"
          >
            Añadir<span className="sr-only"> {item.nombre} al carrito</span>
          </button>
        </div>
      </div>
    </article>
  )
}
