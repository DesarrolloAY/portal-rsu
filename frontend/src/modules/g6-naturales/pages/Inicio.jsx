import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import GrillaProductos from '../components/GrillaProductos'
import { moduloPorSlug } from '../../../core/config/modulos'
import { useAuth } from '../../../core/auth/AuthContext'
import { puedeAdministrar } from '../components/PanelGuard'
import { Boton, VERDE, VERDE_OSC, entrada } from '../components/Ui'
import { g6 } from '../services/g6'

const modulo = moduloPorSlug('productos-naturales')

const PASOS = [
  ['1', 'Elija', 'Busque su producto y mire la ficha con ingredientes y advertencias.'],
  ['2', 'Agregue al carrito', 'Puede juntar varios productos del mismo emprendedor.'],
  ['3', 'Envíe por WhatsApp', 'El pedido llega al emprendedor y ustedes acuerdan el pago y la entrega.'],
]

export default function Inicio() {
  const { user } = useAuth()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || ''
  const categoria = sp.get('categoria') || ''
  const page = Number(sp.get('page') || 1)
  const orden = sp.get('orden') || ''

  const [texto, setTexto] = useState(q)
  const [categorias, setCategorias] = useState([])
  const [res, setRes] = useState({ datos: null, cargando: true, error: '' })
  const [portada, setPortada] = useState('')

  useEffect(() => { g6.categorias().then(setCategorias).catch(() => {}) }, [])

  useEffect(() => {
    const c = new AbortController()
    setRes((r) => ({ ...r, cargando: true, error: '' }))
    g6.catalogo({ q, categoria, page, orden })
      .then((datos) => {
        setRes({ datos, cargando: false, error: '' })
        setPortada((p) => p || datos.data.find((i) => i.imagen)?.imagen || '')
      })
      .catch((e) => e.name !== 'AbortError' && setRes({ datos: null, cargando: false, error: e.message }))
    return () => c.abort()
  }, [q, categoria, page, orden])

  const poner = (cambios) => {
    const n = new URLSearchParams(sp)
    Object.entries(cambios).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)))
    if (!('page' in cambios)) n.delete('page')
    setSp(n)
  }

  const d = res.datos
  return (
    <div>
      <section style={{ background: `linear-gradient(120deg, ${VERDE_OSC}, ${VERDE})` }} className="text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 md:grid-cols-[1.1fr_.9fr] md:py-16">
          <div>
            <nav aria-label="Ruta" className="mb-3 text-base text-white/80">
              <Link to="/" className="underline-offset-4 hover:underline">Inicio</Link> / {modulo.nombre}
            </nav>
            <h1 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{modulo.comercial}</h1>
            <p className="mt-3 max-w-xl text-xl text-white/90">{modulo.lema}. Productos de uso tradicional, hechos por emprendedores adultos mayores del Cusco.</p>
            <form onSubmit={(e) => { e.preventDefault(); poner({ q: texto.trim() }) }} className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row" role="search">
              <input value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Buscar un producto" placeholder="¿Qué busca? Por ejemplo: manzanilla" className={`${entrada} text-tinta`} />
              <button className="min-h-12 rounded-xl bg-maiz-400 px-7 text-lg font-extrabold text-terracota-900 hover:bg-maiz-500">Buscar</button>
            </form>
          </div>
          {portada && (
            <img src={portada} alt="" className="hidden aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl ring-4 ring-white/20 md:block" />
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10">
        {puedeAdministrar(user) && (
          <p className="mb-6 rounded-2xl bg-white p-4 text-lg ring-1 ring-stone-200">
            Usted administra este módulo. <Link to="/productos-naturales/panel" className="font-extrabold underline" style={{ color: VERDE }}>Ir al panel de productos →</Link>
          </p>
        )}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Categorías" className="flex flex-wrap gap-3">
          {[{ slug: '', nombre: 'Todo' }, ...categorias].map((c) => {
            const activo = categoria === c.slug
            return (
              <button key={c.slug || 'todo'} type="button" onClick={() => poner({ categoria: c.slug })} aria-pressed={activo}
                style={activo ? { backgroundColor: VERDE, borderColor: VERDE } : undefined}
                className={`min-h-12 rounded-full border-2 px-6 text-lg font-bold ${activo ? 'text-white' : 'border-stone-300 bg-white hover:border-stone-500'}`}>
                {c.nombre}
              </button>
            )
          })}
        </div>
        <label className="flex items-center gap-3 text-lg font-bold">
          Ordenar por
          <select value={orden} onChange={(e) => poner({ orden: e.target.value })} className={`${entrada} w-auto`}>
            <option value="">Más nuevos</option>
            <option value="precio_asc">Precio: de menor a mayor</option>
            <option value="precio_desc">Precio: de mayor a menor</option>
            <option value="nombre">Nombre (A a Z)</option>
          </select>
        </label>
        </div>

        {q && <p className="mb-4 text-lg">Resultados para «<b>{q}</b>». <button className="font-bold underline" style={{ color: VERDE }} onClick={() => { setTexto(''); poner({ q: '' }) }}>Ver todos</button></p>}

        <GrillaProductos items={d?.data || []} cargando={res.cargando} error={res.error}
          vacio={q || categoria ? 'No encontramos productos con esa búsqueda.' : 'Pronto verá aquí los productos publicados.'} />

        {d && d.last_page > 1 && (
          <nav aria-label="Páginas" className="mt-10 flex items-center justify-center gap-4">
            <Boton variante="borde" disabled={d.current_page <= 1} onClick={() => poner({ page: String(d.current_page - 1) })}>← Anterior</Boton>
            <span className="text-lg font-bold">Página {d.current_page} de {d.last_page}</span>
            <Boton variante="borde" disabled={d.current_page >= d.last_page} onClick={() => poner({ page: String(d.current_page + 1) })}>Siguiente →</Boton>
          </nav>
        )}

        <section aria-labelledby="como" className="mt-16 rounded-3xl bg-white p-8 ring-1 ring-stone-200">
          <h2 id="como" className="font-display text-3xl font-extrabold" style={{ color: VERDE_OSC }}>¿Cómo comprar?</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {PASOS.map(([n, t, txt]) => (
              <li key={n} className="flex gap-4">
                <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl font-extrabold text-white" style={{ backgroundColor: VERDE }}>{n}</span>
                <div><h3 className="text-xl font-bold">{t}</h3><p className="text-lg text-stone-700">{txt}</p></div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-stone-200 pt-6">
            <p className="text-lg">¿Tiene una duda sobre un producto?</p>
            <Boton variante="borde" onClick={() => window.dispatchEvent(new CustomEvent('g6:abrir-agente'))}>Preguntar al asistente</Boton>
          </div>
        </section>
      </div>
    </div>
  )
}
