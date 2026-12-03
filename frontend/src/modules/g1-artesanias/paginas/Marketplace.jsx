import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { g1, RAIZ } from '../api'
import Icono from '../componentes/Icono'
import ProductoCardG1 from '../componentes/ProductoCardG1'
import { Aviso, Cargando, useDatos } from '../componentes/Ui'

/** Marketplace del módulo: categorías a la izquierda, buscador y productos en cuadrícula. */
export default function Marketplace() {
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') || ''
  const q = params.get('q') || ''
  const orden = params.get('orden') || 'recientes'
  const [texto, setTexto] = useState(q)

  const { datos: cats } = useDatos(() => g1('/categorias'), [])

  const [productos, setProductos] = useState([])
  const [pagina, setPagina] = useState(1)
  const [ultima, setUltima] = useState(1)
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const consulta = (page) => {
    const p = new URLSearchParams({ page: String(page), orden })
    if (categoria) p.set('categoria', categoria)
    if (q) p.set('q', q)
    return g1(`/catalogo?${p}`)
  }

  useEffect(() => {
    let vigente = true
    setCargando(true)
    setError('')
    consulta(1)
      .then((d) => {
        if (!vigente) return
        setProductos(d.data)
        setPagina(d.current_page)
        setUltima(d.last_page)
        setTotal(d.total)
      })
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoria, q, orden])

  useEffect(() => setTexto(q), [q])

  const verMas = async () => {
    setCargando(true)
    try {
      const d = await consulta(pagina + 1)
      setProductos((p) => [...p, ...d.data])
      setPagina(d.current_page)
      setUltima(d.last_page)
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  const cambiar = (cambios) => {
    const p = new URLSearchParams(params)
    Object.entries(cambios).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)))
    setParams(p)
  }

  const nombreCategoria = cats?.categorias.find((c) => c.slug === categoria)?.nombre
  const titulo = q ? `Resultados para "${q}"` : nombreCategoria || 'Piezas hechas a mano'

  return (
    <div className="pagina mk">
      <aside className="mk-lateral" aria-label="Categorías">
        <h2>Marketplace</h2>
        <ul className="menu-lateral">
          <li>
            <button type="button" aria-pressed={!categoria} onClick={() => cambiar({ categoria: '' })}>
              <span>Todas las piezas</span>
              <span className="cuenta">{cats?.total ?? ''}</span>
            </button>
          </li>
        </ul>
        <h3>Categorías</h3>
        <ul className="menu-lateral">
          {(cats?.categorias || []).map((c) => (
            <li key={c.id_categoria}>
              <button type="button" aria-pressed={categoria === c.slug} onClick={() => cambiar({ categoria: c.slug })}>
                <span>{c.nombre}</span>
                <span className="cuenta">{c.total}</span>
              </button>
            </li>
          ))}
        </ul>
        <h3>Conozca a quienes las hacen</h3>
        <Link to={`${RAIZ}/artesanos`} className="boton boton-secundario boton-ancho solo-escritorio">
          <Icono nombre="usuarios" /> Ver artesanos
        </Link>
      </aside>

      <section aria-labelledby="titulo-mk">
        <form
          className="buscador"
          role="search"
          onSubmit={(e) => { e.preventDefault(); cambiar({ q: texto.trim() }) }}
          style={{ marginBottom: '1rem' }}
        >
          <Icono nombre="buscar" />
          <label htmlFor="buscar-g1" className="oculto-visual">Buscar artesanías</label>
          <input id="buscar-g1" type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar: retablo, cerámica, Niño Manuelito…" />
        </form>

        <div className="encabezado">
          <div>
            <h1 id="titulo-mk">{titulo}</h1>
            {!cargando && <span className="texto-2">{total} pieza(s)</span>}
          </div>
          <label className="orden">
            <span className="oculto-visual">Ordenar</span>
            <select value={orden} onChange={(e) => cambiar({ orden: e.target.value === 'recientes' ? '' : e.target.value })}>
              <option value="recientes">Más recientes</option>
              <option value="precio_asc">Precio: menor a mayor</option>
              <option value="precio_desc">Precio: mayor a menor</option>
            </select>
          </label>
        </div>

        {q && (
          <p><button type="button" className="enlace-boton" onClick={() => cambiar({ q: '' })}>Quitar la búsqueda</button></p>
        )}

        <Aviso tipo="error">{error}</Aviso>

        {!cargando && !error && productos.length === 0 && (
          <div className="tarjeta vacio">
            <p>Todavía no hay piezas aquí. Pruebe con otra palabra o categoría.</p>
          </div>
        )}

        <div className="cuadricula">
          {productos.map((p) => <ProductoCardG1 key={p.id_item} producto={p} />)}
        </div>

        {cargando && <Cargando />}
        {!cargando && pagina < ultima && (
          <div className="centrado" style={{ marginTop: '1.5rem' }}>
            <button type="button" className="boton boton-secundario" onClick={verMas}>Ver más piezas</button>
          </div>
        )}
      </section>
    </div>
  )
}
