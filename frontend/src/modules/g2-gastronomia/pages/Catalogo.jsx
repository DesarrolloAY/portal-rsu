import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { formatoSoles, moduloPorSlug } from '../../../core/config/modulos'
import PaisajeCusco from '../components/PaisajeCusco'
import PlatoGrid from '../components/PlatoGrid'
import { claseInput, Paginacion, TIEMPOS, useCarga } from '../components/ui'
import { g2 } from '../services/api'

const modulo = moduloPorSlug('gastronomia')
const claseChip = (activo) =>
  `rounded-full px-4 py-2 font-bold transition-colors duration-200 active:translate-y-px ${
    activo ? 'bg-terracota-700 text-white' : 'bg-white text-tinta ring-1 ring-terracota-900/15 hover:bg-terracota-50'
  }`

/** /gastronomia — vitrina pública: portada del Cusco, menú del día, platos y cocineras. */
export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const categoria = params.get('categoria') || ''
  const disponible = params.get('disponible') || ''
  const page = params.get('page') || ''
  const [texto, setTexto] = useState(q)
  const filtrado = Boolean(q || categoria || disponible || page)

  const cambiar = (cambios) => {
    const nuevo = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v ? nuevo.set(k, v) : nuevo.delete(k)))
    if (!('page' in cambios)) nuevo.delete('page')
    setParams(nuevo, { preventScrollReset: true })
  }

  const catalogo = useCarga(() => g2.catalogo({ q, categoria, disponible, page }), [q, categoria, disponible, page])
  const categorias = useCarga(() => g2.categorias(), [])
  const menus = useCarga(() => g2.menus(), [])
  const cocineras = useCarga(() => g2.cocineras(), [])

  return (
    <div className="g2-pagina">
      {/* ================= Portada: atardecer en el Cusco ================= */}
      <section
        className="relative overflow-hidden bg-terracota-900 text-white"
        style={{ backgroundImage: 'radial-gradient(ellipse 70% 90% at 82% 8%, rgb(242 193 78 / 0.38), transparent 60%)' }}
      >
        {/* sol de maíz detrás de los Apus */}
        <div className="pointer-events-none absolute right-[14%] top-16 hidden h-40 w-40 rounded-full bg-maiz-400/80 blur-[1px] lg:block" aria-hidden />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-52 pt-10 md:pb-60">
          <nav aria-label="Ruta" className="mb-6 text-sm text-white/75">
            <Link to="/" className="underline-offset-4 hover:underline">Inicio</Link> / {modulo.nombre}
          </nav>
          <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-balance md:text-7xl">
            Sabores y Tradiciones <span className="text-maiz-400">del Cusco</span>
          </h1>
          <p className="mt-5 max-w-xl text-xl leading-relaxed text-white/90">
            Chiri uchu, pan chuta, api morado… Recetas de familia que cocinan nuestras abuelas y abuelos cusqueños. Pide y coordina por WhatsApp.
          </p>
          <form
            role="search"
            className="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white p-2 shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)]"
            onSubmit={(e) => {
              e.preventDefault()
              cambiar({ q: texto.trim() })
            }}
          >
            <label htmlFor="g2-buscar" className="sr-only">Buscar platos</label>
            <input
              id="g2-buscar"
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="¿Qué se te antoja hoy?"
              className={`${claseInput} border-transparent text-lg`}
            />
            <button className="rounded-xl bg-maiz-400 px-6 text-lg font-extrabold text-terracota-900 transition-colors hover:bg-maiz-500 active:translate-y-px">
              Buscar
            </button>
          </form>
        </div>
        <PaisajeCusco />
      </section>

      {/* ================= Menú del día: pizarra de picantería ================= */}
      {menus.datos?.length > 0 && (
        <section aria-labelledby="g2-menus" className="bg-[#2b120a] text-crema">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="g2-menus" className="font-display text-3xl font-extrabold md:text-4xl">Hoy en la pizarra</h2>
              <p className="text-crema/75">Menús completos a precio de casa</p>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {menus.datos.map((m) => (
                <article key={m.id_menu} className="rounded-[1.75rem] border-2 border-crema/20 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-2xl font-extrabold leading-tight">{m.nombre}</h3>
                    <span className="shrink-0 rounded-full bg-maiz-400 px-3 py-1 font-display text-xl font-extrabold text-terracota-900">
                      {formatoSoles(m.precio)}
                    </span>
                  </div>
                  <ul className="mt-5 space-y-2 text-lg">
                    {m.platos.map((p) => (
                      <li key={p.id_plato} className="flex items-baseline gap-2">
                        <span className="text-sm font-bold uppercase tracking-wide text-maiz-300">{TIEMPOS[p.pivot?.tiempo] || ''}</span>
                        <span className="g2-carta-linea" aria-hidden />
                        <span className="text-right">{p.nombre}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={`cocinera/${m.slug_emprendedor}`}
                    className="mt-5 inline-block font-bold text-crema underline decoration-maiz-400 decoration-2 underline-offset-4 transition-colors hover:text-maiz-300"
                  >
                    Lo prepara {m.nombre_emprendimiento}&nbsp;→
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= Platos ================= */}
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-extrabold md:text-4xl">
            {q ? `Resultados para “${q}”` : 'De la cocina a tu mesa'}
          </h2>
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              className="h-5 w-5 accent-terracota-700"
              checked={disponible === '1'}
              onChange={(e) => cambiar({ disponible: e.target.checked ? '1' : '' })}
            />
            Solo lo que está listo hoy
          </label>
        </div>

        <div className="mb-8 mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
          <button type="button" onClick={() => cambiar({ categoria: '' })} aria-pressed={!categoria} className={claseChip(!categoria)}>
            Todo
          </button>
          {(categorias.datos || []).map((c) => (
            <button
              key={c.id_categoria}
              type="button"
              onClick={() => cambiar({ categoria: c.slug })}
              aria-pressed={categoria === c.slug}
              className={claseChip(categoria === c.slug)}
            >
              {c.nombre} <span className="opacity-70">({c.total})</span>
            </button>
          ))}
          {q && (
            <button
              type="button"
              className="ml-1 font-bold text-terracota-700 underline underline-offset-4"
              onClick={() => {
                setTexto('')
                cambiar({ q: '' })
              }}
            >
              Quitar búsqueda
            </button>
          )}
        </div>

        <PlatoGrid
          items={catalogo.datos?.data || []}
          cargando={catalogo.cargando && !catalogo.datos}
          actualizando={catalogo.cargando && Boolean(catalogo.datos)}
          error={catalogo.error}
          destacarPrimero={!filtrado}
          vacio={filtrado ? 'No encontramos platos con ese filtro. Prueba con “Todo”.' : 'Pronto verás aquí los platos publicados.'}
        />
        <Paginacion pagina={catalogo.datos} onCambiar={(p) => cambiar({ page: String(p) })} />
      </div>

      {/* ================= Cocineras ================= */}
      {cocineras.datos?.length > 0 && (
        <section aria-labelledby="g2-cocineras" className="border-t border-terracota-900/10 bg-terracota-50">
          <div className="g2-zigzag" aria-hidden />
          <div className="mx-auto max-w-7xl px-4 py-14">
            <h2 id="g2-cocineras" className="font-display text-3xl font-extrabold md:text-4xl">Las manos detrás de cada plato</h2>
            <p className="mt-2 max-w-2xl text-lg text-stone-700">
              Adultas y adultos mayores del Cusco acompañados por el programa RSU de la Universidad Andina.
            </p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cocineras.datos.map((c) => (
                <Link
                  key={c.id_emprendedor}
                  to={`cocinera/${c.slug}`}
                  className="group flex flex-col rounded-[2rem] bg-white p-6 ring-1 ring-terracota-900/10 transition-shadow duration-300 hover:shadow-[0_22px_40px_-24px_rgb(61_22_13/0.55)]"
                >
                  <div className="flex items-center gap-4">
                    {c.foto_perfil ? (
                      <img src={c.foto_perfil} alt="" className="h-20 w-20 rounded-full object-cover ring-4 ring-maiz-300" />
                    ) : (
                      <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-maiz-400 font-display text-4xl font-extrabold text-terracota-900" aria-hidden>
                        {c.nombre_publico[0]}
                      </span>
                    )}
                    <span>
                      <span className="block font-display text-2xl font-extrabold leading-tight text-tinta">{c.nombre_emprendimiento}</span>
                      <span className="block text-stone-600">{c.nombre_publico}</span>
                    </span>
                  </div>
                  {c.descripcion && <p className="mt-4 text-lg text-stone-700">“{c.descripcion}”</p>}
                  <span className="mt-auto pt-5 font-bold text-terracota-700">
                    Ver sus {c.total_platos} {c.total_platos === 1 ? 'plato' : 'platos'}{' '}
                    <span className="inline-block transition-transform duration-200 group-hover:translate-x-1" aria-hidden>→</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
