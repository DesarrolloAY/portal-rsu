import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatoSoles } from '../../../core/config/modulos'
import '../g4-textiles.css'
import { adminListarItems, cambiarEstadoProducto, eliminarProducto } from '../services/api'

const ESTADOS = ['borrador', 'publicado', 'agotado', 'oculto']

const COLOR_ESTADO = {
  borrador: { background: 'var(--g4-arena-200)', color: 'var(--g4-800)' },
  publicado: { background: '#d8e4c8', color: '#3a4a26' },
  agotado: { background: '#f3dcc0', color: '#7a4512' },
  oculto: { background: '#e8c7bd', color: '#7a2f1b' },
}

/** Panel admin_g4: lista de prendas del bloque, con publicar/ocultar/eliminar rápidos. */
export default function AdminProductos() {
  const [items, setItems] = useState(null)
  const [filtro, setFiltro] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargar = () => {
    setError('')
    adminListarItems(filtro)
      .then((d) => setItems(d.data))
      .catch((e) => setError(e.message))
  }

  useEffect(cargar, [filtro])

  const alCambiarEstado = async (id, estado) => {
    try {
      await cambiarEstadoProducto(id, estado)
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const alEliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta prenda? Si ya tiene pedidos, se ocultará en vez de borrarse.')) return
    try {
      const r = await eliminarProducto(id)
      setMensaje(r.mensaje || 'Hecho.')
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Mis prendas</h1>
        <Link to="/textiles/admin/productos/nuevo" className="g4t-boton">+ Nueva prenda</Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFiltro('')} className="g4t-chip" style={filtro === '' ? { background: 'var(--g4-800)', color: '#fff' } : { background: 'var(--g4-arena-100)', color: 'var(--g4-800)' }}>
          Todas
        </button>
        {ESTADOS.map((e) => (
          <button key={e} type="button" onClick={() => setFiltro(e)} className="g4t-chip capitalize" style={filtro === e ? { background: 'var(--g4-800)', color: '#fff' } : { background: 'var(--g4-arena-100)', color: 'var(--g4-800)' }}>
            {e}
          </button>
        ))}
      </div>

      {mensaje && <p className="g4t-card mb-3 p-3" style={{ background: '#eaeedd', color: 'var(--g4-900)' }}>{mensaje}</p>}
      {error && <p role="alert" className="g4t-card mb-3 p-3" style={{ background: '#f6e3dc', color: 'var(--g4-900)' }}>{error}</p>}

      {!items ? (
        <p>Cargando...</p>
      ) : items.length === 0 ? (
        <p className="g4t-card p-8 text-center" style={{ color: 'var(--g4-700)' }}>No hay prendas en este filtro.</p>
      ) : (
        <div className="g4t-card overflow-x-auto">
          <table className="g4t-tabla w-full text-left text-sm">
            <thead>
              <tr>
                <th>Prenda</th>
                <th>Emprendedor</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id_producto} className="border-t" style={{ borderColor: 'var(--g4-arena-200)' }}>
                  <td className="font-semibold">
                    <Link to={`/textiles/admin/productos/${p.id_producto}`} className="hover:underline">{p.nombre}</Link>
                  </td>
                  <td style={{ color: 'var(--g4-700)' }}>{p.nombre_emprendimiento}</td>
                  <td>{formatoSoles(p.precio_base)}</td>
                  <td>
                    <select
                      value={p.estado}
                      onChange={(e) => alCambiarEstado(p.id_producto, e.target.value)}
                      className="rounded-full border-0 px-2 py-1 text-xs font-bold capitalize"
                      style={COLOR_ESTADO[p.estado]}
                    >
                      {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="flex gap-3">
                      <Link to={`/textiles/admin/productos/${p.id_producto}`} className="font-semibold hover:underline" style={{ color: 'var(--g4-oxido)' }}>Editar</Link>
                      <button type="button" onClick={() => alEliminar(p.id_producto)} className="font-semibold text-red-700 hover:underline">Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
