import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import PlatoGrid from '../components/PlatoGrid'
import { formatoSoles, moduloPorSlug } from '../../../core/config/modulos'
import { claseInput, Paginacion, TIEMPOS, useCarga } from '../components/ui'
import { g2 } from '../services/api'

const modulo = moduloPorSlug('gastronomia')

/** /gastronomia — vitrina pública: búsqueda, categorías, menús del día y cocineras. */
export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const categoria = params.get('categoria') || ''
  const disponible = params.get('disponible') || ''
  const page = params.get('page') || ''
  const [texto, setTexto] = useState(q)

  const cambiar = (cambios) => {
    const nuevo = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v ? nuevo.set(k, v) : nuevo.delete(k)))
    if (!('page' in cambios)) nuevo.delete('page')
    setParams(nuevo)
  }

  const catalogo = useCarga(() => g2.catalogo({ q, categoria, disponible, page }), [q, categoria, disponible, page])
  const categorias = useCarga(() => g2.categorias(), [])
  const menus = useCarga(() => g2.menus(), [])
  const cocineras = useCarga(() => g2.cocineras(), [])

  return (
    <div>
      <section className="text-white" style={{ background: `linear-gradient(120deg, ${modulo.color}, #3d160d)` }}>
        <div className="mx-auto max-w-7xl px-4 py-12">
          <nav aria-label="Ruta" className="mb-3 text-sm text-white/80">
            <Link to="/" className="underline-offset-4 hover:underline">Inicio</Link> / {modulo.nombre}
          </nav>
          <h1 className="font-display text-4xl font-extrabold md:text-5xl">{modulo.comercial}</h1>
          <p className="mt-2 max-w-2xl text-lg text-white/90">
            Platos típicos, panes y dulces preparados por cocineras y cocineros adultos mayores del Cusco, con recetas de familia.
          </p>
          <form
            role="search"
            className="mt-6 flex max-w-xl gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              cambiar({ q: texto.trim() })
            }}
          >
            <label htmlFor="g2-buscar" className="sr-only">Buscar platos</label>
            <input
              id="g2-buscar"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Busca: chiri uchu, pan chuta, chicha..."
              className={`${claseInput} text-tinta`}
            />
            <button className="rounded-xl bg-maiz-400 px-5 font-extrabold text-terracota-900 hover:bg-maiz-500">Buscar</button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10">
        {menus.datos?.length > 0 && (
          <section aria-labelledby="g2-menus" className="mb-12">
            <h2 id="g2-menus" className="mb-4 font-display text-2xl font-extrabold">Menús de hoy</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {menus.datos.map((m) => (
                <article key={m.id_menu} className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl font-extrabold">{m.nombre}</h3>
                    <span className="text-xl font-extrabold text-terracota-700">{formatoSoles(m.precio)}</span>
                  </div>
                  <Link to={`cocinera/${m.slug_emprendedor}`} className="text-sm font-semibold text-stone-600 underline">
                    {m.nombre_emprendimiento}
                  </Link>
                  <ul className="mt-3 space-y-1">
                    {m.platos.map((p) => (
                      <li key={p.id_plato}>
                        <span className="font-bold text-stone-500">{TIEMPOS[p.pivot?.tiempo] || ''}:</span> {p.nombre}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            onClick={() => cambiar({ categoria: '' })}
            aria-pressed={!categoria}
            className={`rounded-full px-4 py-2 font-bold ring-1 ring-stone-300 ${!categoria ? 'bg-terracota-700 text-white' : 'bg-white'}`}
          >
            Todo
          </button>
          {(categorias.datos || []).map((c) => (
            <button
              key={c.id_categoria}
              type="button"
              onClick={() => cambiar({ categoria: c.slug })}
              aria-pressed={categoria === c.slug}
              className={`rounded-full px-4 py-2 font-bold ring-1 ring-stone-300 ${categoria === c.slug ? 'bg-terracota-700 text-white' : 'bg-white'}`}
            >
              {c.nombre} <span className="opacity-70">({c.total})</span>
            </button>
          ))}
          <label className="ml-auto flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={disponible === '1'}
              onChange={(e) => cambiar({ disponible: e.target.checked ? '1' : '' })}
            />
            Solo disponibles hoy
          </label>
        </div>

        <h2 className="mb-5 font-display text-2xl font-extrabold">
          {q ? `Resultados para “${q}”` : 'Nuestros platos'}
        </h2>
        <PlatoGrid
          items={catalogo.datos?.data || []}
          cargando={catalogo.cargando}
          error={catalogo.error}
          vacio={q || categoria ? 'No encontramos platos con ese filtro.' : 'Pronto verás aquí los platos publicados.'}
        />
        <Paginacion pagina={catalogo.datos} onCambiar={(p) => cambiar({ page: String(p) })} />

        {cocineras.datos?.length > 0 && (
          <section aria-labelledby="g2-cocineras" className="mt-14">
            <h2 id="g2-cocineras" className="mb-4 font-display text-2xl font-extrabold">Nuestras cocineras y cocineros</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cocineras.datos.map((c) => (
                <Link
                  key={c.id_emprendedor}
                  to={`cocinera/${c.slug}`}
                  className="flex items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-stone-200 hover:shadow-md"
                >
                  {c.foto_perfil ? (
                    <img src={c.foto_perfil} alt="" className="h-16 w-16 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-maiz-300 text-2xl font-extrabold text-terracota-900" aria-hidden>
                      {c.nombre_publico[0]}
                    </span>
                  )}
                  <span>
                    <span className="block font-extrabold">{c.nombre_emprendimiento}</span>
                    <span className="block text-sm text-stone-600">{c.nombre_publico} · {c.total_platos} platos</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
