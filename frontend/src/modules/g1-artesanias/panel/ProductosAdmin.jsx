import { useState } from 'react'
import { Link } from 'react-router'
import { ESTADOS_PRODUCTO, g1, RAIZ, soles } from '../api'
import Icono from '../componentes/Icono'
import { Aviso, Cargando, Estado, Foto, useDatos } from '../componentes/Ui'

const FILTROS = [['', 'Todos'], ['publicado', 'Publicados'], ['borrador', 'Borradores'], ['agotado', 'Agotados'], ['oculto', 'Ocultos']]

/** Productos de todos los artesanos del bloque, con filtros. */
export default function ProductosAdmin() {
  const [estado, setEstado] = useState('')
  const [emprendedor, setEmprendedor] = useState('')
  const [pagina, setPagina] = useState(1)
  const { datos: opciones } = useDatos(() => g1('/admin/opciones'), [])
  const { datos, error, cargando } = useDatos(() => {
    const p = new URLSearchParams({ page: String(pagina) })
    if (estado) p.set('estado', estado)
    if (emprendedor) p.set('emprendedor', emprendedor)
    return g1(`/admin/productos?${p}`)
  }, [estado, emprendedor, pagina])

  return (
    <div className="pagina">
      <Link to={`${RAIZ}/panel`} className="volver"><Icono nombre="izquierda" /> Volver al panel</Link>
      <div className="encabezado">
        <h1>Productos</h1>
        <Link to={`${RAIZ}/panel/productos/nuevo`} className="boton"><Icono nombre="mas" /> Publicar un producto</Link>
      </div>

      <div className="chips">
        {FILTROS.map(([v, t]) => (
          <button key={v} type="button" className="chip" aria-pressed={estado === v} onClick={() => { setEstado(v); setPagina(1) }}>{t}</button>
        ))}
      </div>
      <div className="campo" style={{ maxWidth: 420 }}>
        <label htmlFor="filtro-artesano">Artesano</label>
        <select id="filtro-artesano" value={emprendedor} onChange={(e) => { setEmprendedor(e.target.value); setPagina(1) }}>
          <option value="">Todos los artesanos</option>
          {(opciones?.artesanos || []).map((a) => <option key={a.id_emprendedor} value={a.id_emprendedor}>{a.nombre_publico}</option>)}
        </select>
      </div>

      {cargando && <Cargando />}
      <Aviso tipo="error">{error?.message}</Aviso>
      {datos && datos.data.length === 0 && <div className="tarjeta vacio"><p>No hay productos con este filtro.</p></div>}

      <div className="lista">
        {(datos?.data || []).map((p) => (
          <div key={p.id_producto} className="tarjeta fila-item">
            <Foto src={p.imagen} alt="" className="miniatura" />
            <div className="datos">
              <strong style={{ fontSize: '1.1rem' }}>{p.nombre}</strong>
              <div>{soles(p.precio)} · {Number(p.hecho_a_pedido) === 1 ? 'Hecho a pedido' : `${p.stock} en stock`}</div>
              <div className="texto-2">{p.nombre_publico}{p.categoria ? ` · ${p.categoria}` : ''}</div>
              <Estado mapa={ESTADOS_PRODUCTO} estado={p.estado} />
            </div>
            <div className="botones" style={{ margin: 0 }}>
              <Link to={`${RAIZ}/panel/productos/${p.id_producto}`} className="boton boton-secundario boton-chico"><Icono nombre="editar" /> Editar</Link>
              {p.estado === 'publicado' && <Link to={`${RAIZ}/producto/${p.id_producto}`} className="boton boton-secundario boton-chico"><Icono nombre="ojo" /> Ver</Link>}
            </div>
          </div>
        ))}
      </div>

      {datos && datos.last_page > 1 && (
        <div className="botones" style={{ justifyContent: 'center' }}>
          <button type="button" className="boton boton-secundario" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>Anterior</button>
          <span style={{ alignSelf: 'center' }}>Página {datos.current_page} de {datos.last_page}</span>
          <button type="button" className="boton boton-secundario" disabled={pagina >= datos.last_page} onClick={() => setPagina((p) => p + 1)}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
