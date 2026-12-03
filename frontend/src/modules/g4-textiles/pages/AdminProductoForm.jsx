import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import '../g4-textiles.css'
import {
  actualizarProducto, actualizarVariante, crearImagen, crearProducto, crearVariante,
  eliminarImagen, eliminarVariante, marcarImagenPrincipal, obtenerCategorias, obtenerColores,
  obtenerDetalle, obtenerMateriales, obtenerTallas, sincronizarMateriales,
} from '../services/api'

const VACIO = { id_emprendedor: '', id_categoria: '', nombre: '', descripcion: '', fibra: '', cuidados: '', precio_base: '' }

/** Alta y edición de una prenda, con sus variantes (talla/color/stock), imágenes y materiales. */
export default function AdminProductoForm() {
  const { id } = useParams()
  const esNuevo = id === 'nuevo'
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState(VACIO)
  const [detalle, setDetalle] = useState(null) // { item, imagenes, variantes, materiales } al editar
  const [tallas, setTallas] = useState([])
  const [colores, setColores] = useState([])
  const [categorias, setCategorias] = useState([])
  const [materiales, setMateriales] = useState([])
  const [seleccionMateriales, setSeleccionMateriales] = useState([])
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    Promise.all([obtenerTallas(), obtenerColores(), obtenerCategorias(), obtenerMateriales()])
      .then(([t, c, cat, m]) => { setTallas(t); setColores(c); setCategorias(cat); setMateriales(m) })
      .catch((e) => setError(e.message))
  }, [])

  const cargarDetalle = () => {
    if (esNuevo) return
    obtenerDetalle(id)
      .then((d) => {
        setDetalle(d)
        setForm({
          id_emprendedor: d.resumen.id_emprendedor,
          id_categoria: d.item.id_categoria || '',
          nombre: d.item.nombre,
          descripcion: d.item.descripcion || '',
          fibra: d.item.fibra || '',
          cuidados: d.item.cuidados || '',
          precio_base: d.item.precio_base,
        })
        setSeleccionMateriales(d.materiales.map((m) => m.id_material))
      })
      .catch((e) => setError(e.message))
  }

  useEffect(cargarDetalle, [id])

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    setGuardando(true)
    try {
      const datos = { ...form, id_categoria: form.id_categoria || null }
      if (esNuevo) {
        const nuevo = await crearProducto(datos)
        navigate(`/textiles/admin/productos/${nuevo.id_producto}`, { replace: true })
      } else {
        await actualizarProducto(id, datos)
        cargarDetalle()
      }
    } catch (e2) {
      setError(e2.message)
    } finally {
      setGuardando(false)
    }
  }

  const guardarMateriales = async () => {
    try {
      await sincronizarMateriales(id, seleccionMateriales)
      cargarDetalle()
    } catch (e) {
      setError(e.message)
    }
  }

  if (!esNuevo && !detalle) return <p>Cargando...</p>

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/textiles/admin/productos" className="text-sm" style={{ color: 'var(--g4-600)' }}>← Volver a mis prendas</Link>
      <h1 className="mt-2 text-2xl font-extrabold">{esNuevo ? 'Nueva prenda' : `Editar: ${form.nombre}`}</h1>

      {error && <p role="alert" className="g4t-card mt-3 p-3" style={{ background: '#f6e3dc', color: 'var(--g4-900)' }}>{error}</p>}

      <form onSubmit={guardar} className="g4t-card mt-5 space-y-4 p-6">
        <div>
          <label className="g4t-label">Código del emprendedor (id)</label>
          <input type="number" required value={form.id_emprendedor} onChange={cambiar('id_emprendedor')} className="g4t-input" />
          <p className="mt-1 text-xs" style={{ color: 'var(--g4-600)' }}>
            Debe ser un emprendedor del bloque 4. {user?.id_emprendedor ? `Tu perfil: #${user.id_emprendedor}.` : ''}
          </p>
        </div>

        <div>
          <label className="g4t-label">Nombre</label>
          <input type="text" required maxLength={150} value={form.nombre} onChange={cambiar('nombre')} className="g4t-input" />
        </div>

        <div>
          <label className="g4t-label">Descripción</label>
          <textarea value={form.descripcion} onChange={cambiar('descripcion')} rows={3} className="g4t-input" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="g4t-label">Categoría</label>
            <select value={form.id_categoria} onChange={cambiar('id_categoria')} className="g4t-input">
              <option value="">Sin categoría</option>
              {categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="g4t-label">Fibra</label>
            <input type="text" placeholder="alpaca, oveja, cuero..." value={form.fibra} onChange={cambiar('fibra')} className="g4t-input" />
          </div>
        </div>

        <div>
          <label className="g4t-label">Cuidados</label>
          <input type="text" value={form.cuidados} onChange={cambiar('cuidados')} className="g4t-input" />
        </div>

        <div>
          <label className="g4t-label">Precio base (S/)</label>
          <input type="number" step="0.01" min="0" required value={form.precio_base} onChange={cambiar('precio_base')} className="g4t-input w-40" />
        </div>

        <button type="submit" disabled={guardando} className="g4t-boton">
          {guardando ? 'Guardando...' : esNuevo ? 'Crear prenda' : 'Guardar cambios'}
        </button>
      </form>

      {!esNuevo && detalle && (
        <>
          <SeccionMateriales
            materiales={materiales}
            seleccion={seleccionMateriales}
            onCambiar={setSeleccionMateriales}
            onGuardar={guardarMateriales}
          />
          <SeccionVariantes idProducto={id} variantes={detalle.variantes} tallas={tallas} colores={colores} onCambio={cargarDetalle} setError={setError} />
          <SeccionImagenes idProducto={id} imagenes={detalle.imagenes} onCambio={cargarDetalle} setError={setError} />
        </>
      )}
    </div>
  )
}

function SeccionMateriales({ materiales, seleccion, onCambiar, onGuardar }) {
  const alternar = (id) => onCambiar((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <section className="g4t-card mt-6 p-6">
      <h2 className="mb-3 text-lg font-extrabold">Materiales</h2>
      <div className="flex flex-wrap gap-2">
        {materiales.map((m) => {
          const activo = seleccion.includes(m.id_material)
          return (
            <button
              key={m.id_material} type="button" onClick={() => alternar(m.id_material)}
              className="rounded-full border-2 px-3 py-1 text-sm font-semibold"
              style={activo ? { borderColor: 'var(--g4-700)', background: 'var(--g4-700)', color: '#fff' } : { borderColor: 'var(--g4-arena-200)' }}
            >
              {m.nombre}
            </button>
          )
        })}
      </div>
      <button type="button" onClick={onGuardar} className="g4t-boton-secundario mt-3 text-sm">Guardar materiales</button>
    </section>
  )
}

function SeccionVariantes({ idProducto, variantes, tallas, colores, onCambio, setError }) {
  const [nueva, setNueva] = useState({ id_talla: '', id_color: '', stock: 0, precio_adicional: 0 })

  const agregar = async (e) => {
    e.preventDefault()
    try {
      await crearVariante(idProducto, {
        id_talla: nueva.id_talla || null,
        id_color: nueva.id_color || null,
        stock: Number(nueva.stock),
        precio_adicional: Number(nueva.precio_adicional) || 0,
      })
      setNueva({ id_talla: '', id_color: '', stock: 0, precio_adicional: 0 })
      onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  const actualizarStock = async (v, stock) => {
    try {
      await actualizarVariante(idProducto, v.id_variante, { id_talla: v.id_talla, id_color: v.id_color, stock: Number(stock), precio_adicional: v.precio_adicional })
      onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  const borrar = async (idVariante) => {
    try {
      await eliminarVariante(idProducto, idVariante)
      onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="g4t-card mt-6 p-6">
      <h2 className="mb-3 text-lg font-extrabold">Tallas, colores y stock</h2>

      {variantes.length > 0 && (
        <table className="g4t-tabla mb-4 w-full text-left text-sm">
          <thead><tr><th>Talla</th><th>Color</th><th>Stock</th><th>Extra S/</th><th></th></tr></thead>
          <tbody>
            {variantes.map((v) => (
              <tr key={v.id_variante} className="border-t" style={{ borderColor: 'var(--g4-arena-200)' }}>
                <td>{v.talla?.codigo || '—'}</td>
                <td>{v.color?.nombre || '—'}</td>
                <td>
                  <input type="number" min="0" defaultValue={v.stock} onBlur={(e) => actualizarStock(v, e.target.value)} className="g4t-input w-20" />
                </td>
                <td>{Number(v.precio_adicional).toFixed(2)}</td>
                <td><button type="button" onClick={() => borrar(v.id_variante)} className="font-semibold text-red-700">Quitar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <form onSubmit={agregar} className="flex flex-wrap items-end gap-3">
        <div>
          <label className="g4t-label">Talla</label>
          <select value={nueva.id_talla} onChange={(e) => setNueva((n) => ({ ...n, id_talla: e.target.value }))} className="g4t-input">
            <option value="">Sin talla</option>
            {tallas.map((t) => <option key={t.id_talla} value={t.id_talla}>{t.codigo}</option>)}
          </select>
        </div>
        <div>
          <label className="g4t-label">Color</label>
          <select value={nueva.id_color} onChange={(e) => setNueva((n) => ({ ...n, id_color: e.target.value }))} className="g4t-input">
            <option value="">Sin color</option>
            {colores.map((c) => <option key={c.id_color} value={c.id_color}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="g4t-label">Stock</label>
          <input type="number" min="0" required value={nueva.stock} onChange={(e) => setNueva((n) => ({ ...n, stock: e.target.value }))} className="g4t-input w-24" />
        </div>
        <div>
          <label className="g4t-label">Precio extra S/</label>
          <input type="number" min="0" step="0.01" value={nueva.precio_adicional} onChange={(e) => setNueva((n) => ({ ...n, precio_adicional: e.target.value }))} className="g4t-input w-28" />
        </div>
        <button type="submit" className="g4t-boton-secundario text-sm">Agregar variante</button>
      </form>
    </section>
  )
}

function SeccionImagenes({ idProducto, imagenes, onCambio, setError }) {
  const [url, setUrl] = useState('')
  const [alt, setAlt] = useState('')

  const agregar = async (e) => {
    e.preventDefault()
    try {
      await crearImagen(idProducto, { url_imagen: url, texto_alternativo: alt, es_principal: imagenes.length === 0 })
      setUrl('')
      setAlt('')
      onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="g4t-card mt-6 p-6">
      <h2 className="mb-3 text-lg font-extrabold">Imágenes</h2>

      {imagenes.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-3">
          {imagenes.map((img) => (
            <div key={img.id_imagen} className="w-28">
              <img
                src={img.url_imagen} alt={img.texto_alternativo}
                className="aspect-square w-full rounded-xl object-cover"
                style={img.es_principal ? { outline: `2px solid var(--g4-oxido)` } : undefined}
              />
              <div className="mt-1 flex justify-between text-xs">
                {!img.es_principal && (
                  <button type="button" onClick={() => marcarImagenPrincipal(idProducto, img.id_imagen).then(onCambio)} style={{ color: 'var(--g4-oxido)' }}>Principal</button>
                )}
                <button type="button" onClick={() => eliminarImagen(idProducto, img.id_imagen).then(onCambio)} className="text-red-700">Quitar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={agregar} className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
          <label className="g4t-label">URL de la imagen</label>
          <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="g4t-input" />
        </div>
        <div className="min-w-48 flex-1">
          <label className="g4t-label">Texto alternativo</label>
          <input type="text" required value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Chalina roja de alpaca" className="g4t-input" />
        </div>
        <button type="submit" className="g4t-boton-secundario text-sm">Agregar imagen</button>
      </form>
      <p className="mt-2 text-xs" style={{ color: 'var(--g4-600)' }}>
        Por ahora se pega la URL de una imagen ya subida (ej. a un hosting de imágenes). La carga de archivos directa queda pendiente.
      </p>
    </section>
  )
}
