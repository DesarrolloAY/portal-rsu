import PlatoCard from './PlatoCard'

/**
 * Grilla de platos de G2 con tarjeta propia (PlatoCard). El carrito sigue siendo el del núcleo.
 *
 * - cargando: primera carga, sin datos aún → esqueleto.
 * - actualizando: llega un filtro nuevo → los platos actuales se atenúan en su sitio
 *   (sin parpadeo) y solo los platos nuevos entran en cascada.
 * - destacarPrimero: el primer plato ocupa dos columnas en versión horizontal.
 */
export default function PlatoGrid({ items, cargando, actualizando = false, error, destacarPrimero = false, vacio = 'Pronto verás aquí los platos publicados.' }) {
  if (cargando) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-[26rem] animate-pulse rounded-[2rem] bg-stone-200/70" />
        ))}
      </div>
    )
  }
  if (error) return <p role="alert" className="g2-aviso rounded-2xl bg-red-50 p-5 font-semibold text-red-800">{error}</p>
  if (!items.length) {
    return <p className="g2-aviso rounded-[2rem] bg-white p-10 text-center text-lg text-stone-600 ring-1 ring-terracota-900/10">{vacio}</p>
  }

  const destacar = destacarPrimero && items.length >= 3

  return (
    <div className="g2-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy={actualizando}>
      {items.map((item, i) => (
        <div
          key={item.id_item}
          className={`g2-llega flex ${destacar && i === 0 ? 'sm:col-span-2 lg:col-span-3' : ''}`}
          style={{ '--i': i }}
        >
          <PlatoCard item={item} destacado={destacar && i === 0} />
        </div>
      ))}
    </div>
  )
}
