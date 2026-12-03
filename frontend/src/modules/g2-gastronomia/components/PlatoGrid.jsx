import { Link } from 'react-router'
import ProductoCard from '../../../core/components/ProductoCard'

/**
 * Grilla de platos: reutiliza ProductoCard del núcleo (carrito común) y añade el enlace al
 * detalle del plato y las etiquetas propias de Gastronomía (porción, disponibilidad).
 */
export default function PlatoGrid({ items, cargando, error, vacio = 'Pronto verás aquí los platos publicados.' }) {
  if (cargando) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-96 animate-pulse rounded-3xl bg-stone-200/70" />
        ))}
      </div>
    )
  }
  if (error) return <p role="alert" className="rounded-2xl bg-red-50 p-5 font-semibold text-red-800">{error}</p>
  if (!items.length) return <p className="rounded-2xl bg-white p-8 text-center text-lg text-stone-600 ring-1 ring-stone-200">{vacio}</p>

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.id_item} className="flex flex-col">
          <ProductoCard item={item} />
          <div className="mt-2 flex flex-wrap items-center gap-2 px-1 text-sm">
            {item.porcion && <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-stone-200">{item.porcion}</span>}
            {Number(item.disponible_hoy) === 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900">Por encargo</span>
            )}
            <Link to={`/gastronomia/plato/${item.id_item}`} className="ml-auto font-bold text-terracota-700 underline underline-offset-4">
              Ver detalle<span className="sr-only"> de {item.nombre}</span>
            </Link>
          </div>
        </div>
      ))}
    </div>
  )
}
