import { useEffect, useState } from 'react'
import { api } from '../../core/api/client'

const API_FAQS = '/core/admin/bloques/G3/faqs'

const nuevaPregunta = { pregunta: '', respuesta: '', orden: 0, activo: true }
const productoVacio = {
  id_emprendedor: '',
  id_categoria: '',
  nombre: '',
  descripcion: '',
  medidas: '',
  edad_recomendada: '',
  advertencia_seguridad: '',
  precio: '',
  stock: '0',
  personalizable: false,
  estado: 'borrador',
  materiales: [],
}

export default function AdminPanel({ onConfiguracionActualizada, usuario }) {
  const [configuracion, setConfiguracion] = useState(null)
  const [faqs, setFaqs] = useState([])
  const [nueva, setNueva] = useState(nuevaPregunta)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [opciones, setOpciones] = useState({ emprendedores: [], categorias: [], materiales: [] })
  const [productos, setProductos] = useState([])
  const [productoEditando, setProductoEditando] = useState(null)
  const [formProducto, setFormProducto] = useState(productoVacio)
  const [productoDetalle, setProductoDetalle] = useState(null)

  const cargar = async (signal) => {
    setCargando(true)
    setError('')
    try {
      const [config, preguntas] = await Promise.all([
        api('/g3/configuracion', { signal }),
        api('/g3/admin/faqs', { signal }),
      ])
      setConfiguracion(config.configuracion)
      setFaqs(preguntas.faqs)
      await cargarCatalogoAdmin()
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const control = new AbortController()
    cargar(control.signal)
    return () => control.abort()
  }, [])

  const cargarCatalogoAdmin = async () => {
    const [opcionesResult, productosResult] = await Promise.all([
      api('/g3/admin/opciones'),
      api('/g3/admin/productos'),
    ])
    setOpciones(opcionesResult)
    setProductos(productosResult.data || [])
  }

  const guardarConfiguracion = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const resultado = await api('/g3/admin/configuracion', {
        method: 'PUT',
        body: configuracion,
      })
      setConfiguracion(resultado.configuracion)
      onConfiguracionActualizada(resultado.configuracion)
      setMensaje('Configuración guardada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const guardarFaq = async (faq) => {
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const resultado = await api(`${API_FAQS}/${faq.id_pregunta}`, {
        method: 'PUT',
        body: faq,
      })
      setFaqs((lista) => lista.map((item) => item.id_pregunta === faq.id_pregunta ? resultado.faq : item))
      setMensaje('Pregunta frecuente guardada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const agregarFaq = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const resultado = await api(API_FAQS, { method: 'POST', body: nueva })
      setFaqs((lista) => [...lista, resultado.faq])
      setNueva(nuevaPregunta)
      setMensaje('Pregunta frecuente agregada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const eliminarFaq = async (id) => {
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      await api(`${API_FAQS}/${id}`, { method: 'DELETE' })
      setFaqs((lista) => lista.filter((faq) => faq.id_pregunta !== id))
      setMensaje('Pregunta frecuente eliminada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const cambiarFaq = (id, campo, valor) =>
    setFaqs((lista) => lista.map((faq) => faq.id_pregunta === id ? { ...faq, [campo]: valor } : faq))

  const abrirNuevoProducto = () => {
    setProductoEditando(null)
    setProductoDetalle(null)
    setFormProducto(productoVacio)
  }

  const editarProducto = async (id) => {
    setGuardando(true)
    setError('')
    try {
      const detalle = await api(`/g3/admin/productos/${id}`)
      setProductoDetalle(detalle)
      setProductoEditando(id)
      setFormProducto({
        id_emprendedor: String(detalle.producto.id_emprendedor),
        id_categoria: detalle.producto.id_categoria ? String(detalle.producto.id_categoria) : '',
        nombre: detalle.producto.nombre || '',
        descripcion: detalle.producto.descripcion || '',
        medidas: detalle.producto.medidas || '',
        edad_recomendada: detalle.producto.edad_recomendada || '',
        advertencia_seguridad: detalle.producto.advertencia_seguridad || '',
        precio: String(detalle.producto.precio),
        stock: String(detalle.producto.stock),
        personalizable: Boolean(detalle.producto.personalizable),
        estado: detalle.producto.estado,
        materiales: (detalle.materiales || []).map(Number),
      })
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const guardarProducto = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    const body = {
      ...formProducto,
      id_emprendedor: formProducto.id_emprendedor ? Number(formProducto.id_emprendedor) : null,
      id_categoria: formProducto.id_categoria ? Number(formProducto.id_categoria) : null,
      precio: formProducto.precio === '' ? 0 : Number(formProducto.precio),
      stock: formProducto.stock === '' ? 0 : Number(formProducto.stock),
      personalizable: Boolean(formProducto.personalizable),
      materiales: formProducto.materiales.map(Number),
    }
    try {
      let resultado
      if (productoEditando) {
        resultado = await api(`/g3/admin/productos/${productoEditando}`, { method: 'PUT', body })
      } else {
        resultado = await api('/g3/admin/productos', { method: 'POST', body })
        setProductoEditando(resultado.id_producto)
        setProductoDetalle(resultado)
      }
      await cargarCatalogoAdmin()
      setMensaje('Producto guardado.')
    } catch (e) {
      setError(e.errors ? 'Revisa los campos del producto.' : e.message)
    } finally {
      setGuardando(false)
    }
  }

  const eliminarProducto = async (id) => {
    if (!window.confirm('¿Eliminar o ocultar este producto?')) return
    setGuardando(true)
    setError('')
    try {
      const resultado = await api(`/g3/admin/productos/${id}`, { method: 'DELETE' })
      setMensaje(resultado.message)
      setProductoEditando(null)
      setProductoDetalle(null)
      setFormProducto(productoVacio)
      await cargarCatalogoAdmin()
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const subirFotos = async (e) => {
    if (!productoEditando) {
      setError('Guarde el producto antes de subir fotos.')
      return
    }
    const fotos = Array.from(e.target.files || [])
    if (!fotos.length) return
    const formData = new FormData()
    fotos.forEach((foto) => formData.append('fotos[]', foto))
    setGuardando(true)
    setError('')
    try {
      const detalle = await api(`/g3/admin/productos/${productoEditando}/fotos`, { method: 'POST', body: formData })
      setProductoDetalle(detalle)
      setMensaje('Fotos cargadas.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
      e.target.value = ''
    }
  }

  const usarFotoPrincipal = async (idFoto) => {
    setGuardando(true)
    try {
      setProductoDetalle(await api(`/g3/admin/fotos/${idFoto}/principal`, { method: 'PUT' }))
      setMensaje('Foto principal actualizada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const eliminarFoto = async (idFoto) => {
    if (!window.confirm('¿Eliminar esta foto?')) return
    setGuardando(true)
    try {
      setProductoDetalle(await api(`/g3/admin/fotos/${idFoto}`, { method: 'DELETE' }))
      setMensaje('Foto eliminada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const alternarMaterial = (idMaterial) => {
    setFormProducto((actual) => ({
      ...actual,
      materiales: actual.materiales.includes(idMaterial)
        ? actual.materiales.filter((id) => id !== idMaterial)
        : [...actual.materiales, idMaterial],
    }))
  }

  if (cargando) return <p className="py-8 text-stone-600">Cargando administración...</p>

  return (
    <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-8">
      <h2 className="font-display text-2xl font-extrabold">Administración de G3</h2>
      <p className="mt-1 text-sm text-stone-600">Sesión: {usuario.name}</p>
      <p className="mt-2 text-sm text-stone-600">
        El QR y los datos de pago no están definidos en el esquema SQL v03. El portal sigue derivando los pedidos y el acuerdo de pago al WhatsApp de cada emprendedor.
      </p>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      {mensaje && <p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">{mensaje}</p>}

      {configuracion && (
        <form onSubmit={guardarConfiguracion} className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">
            Nombre comercial del módulo
            <input required maxLength={120} value={configuracion.nombre_comercial || ''} onChange={(e) => setConfiguracion({ ...configuracion, nombre_comercial: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            WhatsApp de soporte (9 dígitos)
            <input inputMode="numeric" pattern="9[0-9]{8}" maxLength={9} value={configuracion.whatsapp_soporte || ''} onChange={(e) => setConfiguracion({ ...configuracion, whatsapp_soporte: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            Color del módulo
            <input type="color" value={configuracion.color_hex || '#C2507A'} onChange={(e) => setConfiguracion({ ...configuracion, color_hex: e.target.value })} className="mt-1 block h-12 w-full rounded-xl border border-stone-300 p-1" />
          </label>
          <label className="text-sm font-semibold">
            Icono (emoji o texto corto)
            <input maxLength={40} value={configuracion.icono || ''} onChange={(e) => setConfiguracion({ ...configuracion, icono: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Descripción
            <textarea maxLength={400} rows={2} value={configuracion.descripcion || ''} onChange={(e) => setConfiguracion({ ...configuracion, descripcion: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            URL de imagen de portada
            <input maxLength={255} value={configuracion.imagen_portada || ''} onChange={(e) => setConfiguracion({ ...configuracion, imagen_portada: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <button disabled={guardando} className="rounded-xl bg-terracota-700 px-5 py-3 font-bold text-white disabled:opacity-60 md:col-span-2">
            {guardando ? 'Guardando...' : 'Guardar configuración'}
          </button>
        </form>
      )}

      <div className="mt-10 border-t border-stone-200 pt-6">
        <h3 className="font-display text-xl font-extrabold">Preguntas frecuentes</h3>
        <p className="mt-1 text-sm text-stone-600">Publica solo respuestas confirmadas por el equipo del módulo.</p>
        <div className="mt-4 space-y-4">
          {faqs.map((faq) => (
            <article key={faq.id_pregunta} className="grid gap-3 rounded-2xl bg-crema p-4">
              <input aria-label="Pregunta" maxLength={255} value={faq.pregunta} onChange={(e) => cambiarFaq(faq.id_pregunta, 'pregunta', e.target.value)} className="rounded-xl border border-stone-300 p-3 font-semibold" />
              <textarea aria-label="Respuesta" maxLength={2000} rows={3} value={faq.respuesta} onChange={(e) => cambiarFaq(faq.id_pregunta, 'respuesta', e.target.value)} className="rounded-xl border border-stone-300 p-3" />
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={Boolean(faq.activo)} onChange={(e) => cambiarFaq(faq.id_pregunta, 'activo', e.target.checked)} />
                  Visible al público
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  Orden
                  <input type="number" min="0" max="999" value={faq.orden ?? 0} onChange={(e) => cambiarFaq(faq.id_pregunta, 'orden', Number(e.target.value))} className="w-20 rounded-lg border border-stone-300 p-2" />
                </label>
                <button type="button" disabled={guardando} onClick={() => guardarFaq(faq)} className="rounded-lg bg-terracota-700 px-4 py-2 font-bold text-white disabled:opacity-60">Guardar</button>
                <button type="button" disabled={guardando} onClick={() => window.confirm('¿Eliminar esta pregunta frecuente?') && eliminarFaq(faq.id_pregunta)} className="rounded-lg border border-red-300 px-4 py-2 font-bold text-red-800 disabled:opacity-60">Eliminar</button>
              </div>
            </article>
          ))}
          {faqs.length === 0 && <p className="text-sm text-stone-600">Todavía no hay preguntas frecuentes para este módulo.</p>}
        </div>

        <form onSubmit={agregarFaq} className="mt-6 grid gap-3 rounded-2xl border border-dashed border-stone-300 p-4">
          <h4 className="font-bold">Agregar pregunta</h4>
          <input required maxLength={255} placeholder="Pregunta" value={nueva.pregunta} onChange={(e) => setNueva({ ...nueva, pregunta: e.target.value })} className="rounded-xl border border-stone-300 p-3" />
          <textarea required maxLength={2000} rows={3} placeholder="Respuesta confirmada" value={nueva.respuesta} onChange={(e) => setNueva({ ...nueva, respuesta: e.target.value })} className="rounded-xl border border-stone-300 p-3" />
          <button disabled={guardando} className="rounded-xl border-2 border-terracota-700 px-5 py-3 font-bold text-terracota-700 disabled:opacity-60">
            {guardando ? 'Guardando...' : 'Agregar FAQ'}
          </button>
        </form>
      </div>

      <div className="mt-10 border-t border-stone-200 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-extrabold">Productos G3</h3>
            <p className="mt-1 text-sm text-stone-600">Administra precios, stock, personalización, medidas y fotos.</p>
          </div>
          <button type="button" onClick={abrirNuevoProducto} className="rounded-xl bg-terracota-700 px-4 py-2 font-bold text-white">
            Nuevo producto
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {productos.map((producto) => (
            <article key={producto.id_producto} className="flex items-center gap-3 rounded-2xl bg-crema p-3">
              {producto.imagen
                ? <img src={producto.imagen} alt="" className="h-20 w-20 rounded-xl object-cover" />
                : <span className="grid h-20 w-20 place-items-center rounded-xl bg-white text-3xl">🧸</span>}
              <div className="min-w-0 flex-1">
                <h4 className="truncate font-bold">{producto.nombre}</h4>
                <p className="text-sm text-stone-600">S/ {Number(producto.precio).toFixed(2)} · Stock {producto.stock}</p>
                <p className="text-xs font-semibold uppercase text-stone-500">{producto.estado}</p>
              </div>
              <button type="button" onClick={() => editarProducto(producto.id_producto)} className="rounded-lg border-2 border-terracota-700 px-3 py-2 font-bold text-terracota-700">
                Editar
              </button>
            </article>
          ))}
          {productos.length === 0 && <p className="text-sm text-stone-600 md:col-span-2">Todavía no hay productos G3 registrados.</p>}
        </div>

        <form onSubmit={guardarProducto} className="mt-6 grid gap-4 rounded-2xl border border-stone-200 p-4 md:grid-cols-2">
          <h4 className="font-display text-lg font-extrabold md:col-span-2">
            {productoEditando ? 'Editar producto' : 'Crear producto'}
          </h4>
          <label className="text-sm font-semibold">
            Emprendedor
            <select required value={formProducto.id_emprendedor} onChange={(e) => setFormProducto({ ...formProducto, id_emprendedor: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3">
              <option value="">Seleccione un emprendedor</option>
              {opciones.emprendedores.map((emprendedor) => (
                <option key={emprendedor.id_emprendedor} value={emprendedor.id_emprendedor}>{emprendedor.nombre_publico}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Categoría
            <select value={formProducto.id_categoria} onChange={(e) => setFormProducto({ ...formProducto, id_categoria: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3">
              <option value="">Sin categoría</option>
              {opciones.categorias.map((categoria) => (
                <option key={categoria.id_categoria} value={categoria.id_categoria}>{categoria.nombre}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Nombre del producto
            <input required maxLength={150} value={formProducto.nombre} onChange={(e) => setFormProducto({ ...formProducto, nombre: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Descripción
            <textarea rows={3} maxLength={5000} value={formProducto.descripcion} onChange={(e) => setFormProducto({ ...formProducto, descripcion: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            Medidas
            <input maxLength={60} placeholder="Ej. 40 cm de alto" value={formProducto.medidas} onChange={(e) => setFormProducto({ ...formProducto, medidas: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            Edad recomendada
            <input maxLength={40} placeholder="Ej. 3+ años" value={formProducto.edad_recomendada} onChange={(e) => setFormProducto({ ...formProducto, edad_recomendada: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Advertencia de seguridad
            <input maxLength={255} placeholder="Ej. Contiene piezas pequeñas" value={formProducto.advertencia_seguridad} onChange={(e) => setFormProducto({ ...formProducto, advertencia_seguridad: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            Precio (S/)
            <input required type="number" min="0" step="0.01" value={formProducto.precio} onChange={(e) => setFormProducto({ ...formProducto, precio: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            Stock
            <input required type="number" min="0" step="1" value={formProducto.stock} onChange={(e) => setFormProducto({ ...formProducto, stock: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={formProducto.personalizable} onChange={(e) => setFormProducto({ ...formProducto, personalizable: e.target.checked })} />
            Se puede personalizar
          </label>
          <label className="text-sm font-semibold">
            Estado
            <select value={formProducto.estado} onChange={(e) => setFormProducto({ ...formProducto, estado: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3">
              <option value="borrador">Borrador</option>
              <option value="publicado">Publicado</option>
              <option value="agotado">Agotado</option>
              <option value="oculto">Oculto</option>
            </select>
          </label>
          <fieldset className="md:col-span-2">
            <legend className="text-sm font-semibold">Materiales</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {opciones.materiales.map((material) => (
                <label key={material.id_material} className="flex items-center gap-2 rounded-xl border border-stone-300 px-3 py-2 text-sm">
                  <input type="checkbox" checked={formProducto.materiales.includes(material.id_material)} onChange={() => alternarMaterial(material.id_material)} />
                  {material.nombre}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button disabled={guardando} className="rounded-xl bg-terracota-700 px-5 py-3 font-bold text-white disabled:opacity-60">
              {guardando ? 'Guardando...' : 'Guardar producto'}
            </button>
            {productoEditando && (
              <button type="button" disabled={guardando} onClick={() => eliminarProducto(productoEditando)} className="rounded-xl border border-red-300 px-5 py-3 font-bold text-red-800 disabled:opacity-60">
                Eliminar
              </button>
            )}
          </div>
        </form>

        {productoEditando && (
          <div className="mt-4 rounded-2xl border border-stone-200 p-4">
            <h4 className="font-bold">Fotos del producto</h4>
            <p className="mt-1 text-sm text-stone-600">Máximo 12 fotos. Cada imagen debe incluir texto alternativo en el sistema.</p>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={subirFotos} className="mt-3 block w-full text-sm" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {(productoDetalle?.imagenes || []).map((foto) => (
                <figure key={foto.id_imagen} className="overflow-hidden rounded-xl border border-stone-200">
                  <img src={foto.url_imagen} alt={foto.texto_alternativo} className="h-40 w-full object-cover" />
                  <div className="flex gap-2 p-2">
                    {foto.es_principal
                      ? <span className="rounded-lg bg-green-100 px-2 py-1 text-xs font-bold text-green-800">Principal</span>
                      : <button type="button" onClick={() => usarFotoPrincipal(foto.id_imagen)} className="rounded-lg border px-2 py-1 text-xs font-bold">Principal</button>}
                    <button type="button" onClick={() => eliminarFoto(foto.id_imagen)} className="rounded-lg border border-red-300 px-2 py-1 text-xs font-bold text-red-800">Eliminar</button>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
