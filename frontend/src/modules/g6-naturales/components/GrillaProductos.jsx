import TarjetaProducto from './TarjetaProducto'

/** Grilla con estados de carga, error y vacío (equivalente a CatalogoGrid del núcleo, con TarjetaProducto del G6). */
export default function GrillaProductos({ items, cargando, error, vacio = 'Pronto verá aquí los productos publicados.', columnas = 'lg:grid-cols-4' }) {
  if (cargando) {
    return (
      <div className={`grid gap-5 sm:grid-cols-2 ${columnas}`} aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-3xl bg-stone-200/70" />)}
      </div>
    )
  }
  if (error) return <p role="alert" className="rounded-2xl bg-red-50 p-5 text-lg font-semibold text-red-800">{error}</p>
  if (!items.length) return <p className="rounded-2xl bg-white p-8 text-center text-xl text-stone-600 ring-1 ring-stone-200">{vacio}</p>
  return (
    <div className={`grid gap-5 sm:grid-cols-2 ${columnas}`}>
      {items.map((item) => <TarjetaProducto key={`${item.tipo_item}-${item.id_item}`} item={item} />)}
    </div>
  )
}
