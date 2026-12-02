import ProductoCard from './ProductoCard'

/** Grilla con estados de carga, error y vacío. */
export default function CatalogoGrid({ items, cargando, error, vacio = 'Pronto verás aquí los productos publicados.' }) {
  if (cargando) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-3xl bg-stone-200/70" />
        ))}
      </div>
    )
  }
  if (error) return <p role="alert" className="rounded-2xl bg-red-50 p-5 font-semibold text-red-800">{error}</p>
  if (!items.length) return <p className="rounded-2xl bg-white p-8 text-center text-lg text-stone-600 ring-1 ring-stone-200">{vacio}</p>

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <ProductoCard key={`${item.tipo_item}-${item.id_item}`} item={item} />
      ))}
    </div>
  )
}
