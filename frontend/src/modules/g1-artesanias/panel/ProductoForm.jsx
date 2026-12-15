import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { erroresCampos, g1, g1Archivos, RAIZ } from '../api'
import Icono from '../componentes/Icono'
import { Aviso, BotonConfirmar, Campo, Cargando, useDatos } from '../componentes/Ui'

const ACEPTA = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'
const VACIO = {
  id_emprendedor: '', id_categoria: '', nombre: '', descripcion: '', tecnica: '', historia_cultural: '',
  precio: '', stock: '1', hecho_a_pedido: '0', estado: 'publicado', materiales: [],
}

/** Crear o editar un producto: datos, historia, materiales y fotos. */
export default function ProductoForm() {
  const { id } = useParams()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const { datos: op, cargando: cargandoOp } = useDatos(() => g1('/admin/opciones'), [])
  const { datos, cargando, setDatos } = useDatos(() => (id ? g1(`/admin/productos/${id}`) : Promise.resolve(null)), [id])

  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!datos) { setForm(VACIO); return }
    const p = datos.producto
    setForm({
      id_emprendedor: String(p.id_emprendedor), id_categoria: p.id_categoria ? String(p.id_categoria) : '',
      nombre: p.nombre || '', descripcion: p.descripcion || '', tecnica: p.tecnica || '', historia_cultural: p.historia_cultural || '',
      precio: String(p.precio), stock: String(p.stock), hecho_a_pedido: String(Number(p.hecho_a_pedido)), estado: p.estado,
      materiales: datos.materiales.map(Number),
    })
  }, [datos])

  if (cargando || cargandoOp) return <div className="pagina"><Cargando /></div>

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const alternarMaterial = (idM) => setForm((f) => ({
    ...f, materiales: f.materiales.includes(idM) ? f.materiales.filter((m) => m !== idM) : [...f.materiales, idM],
  }))

  const guardar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setErrores({})
    setAviso(null)
    const body = {
      ...form,
      id_emprendedor: form.id_emprendedor ? Number(form.id_emprendedor) : null,
      id_categoria: form.id_categoria ? Number(form.id_categoria) : null,
      precio: form.precio === '' ? null : Number(form.precio),
      stock: form.stock === '' ? 0 : Number(form.stock),
      hecho_a_pedido: form.hecho_a_pedido === '1',
    }
    try {
      if (id) {
        setDatos(await g1(`/admin/productos/${id}`, { method: 'PUT', body }))
        setAviso({ tipo: 'exito', texto: 'Cambios guardados.' })
      } else {
        const r = await g1('/admin/productos', { method: 'POST', body })
        navegar(`${RAIZ}/panel/productos/${r.id_producto}`, { replace: true, state: { nuevo: true } })
        return
      }
    } catch (err) {
      setErrores(erroresCampos(err))
      setAviso({ tipo: 'error', texto: err.errors ? 'Revise los campos marcados en rojo.' : err.message })
    } finally {
      setGuardando(false)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const borrar = async () => {
    try {
      const r = await g1(`/admin/productos/${id}`, { method: 'DELETE' })
      if (r.oculto) { setAviso({ tipo: 'alerta', texto: r.message }); setDatos(await g1(`/admin/productos/${id}`)) } else navegar(`${RAIZ}/panel/productos`)
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    }
  }

  const opcion = (nombre, valor, titulo, texto) => (
    <label className="opcion" key={valor}>
      <input type="radio" name={nombre} value={valor} checked={form[nombre] === valor} onChange={set(nombre)} />
      <span><strong>{titulo}</strong>{texto}</span>
    </label>
  )

  return (
    <div className="pagina" style={{ maxWidth: 860 }}>
      <Link to={`${RAIZ}/panel/productos`} className="volver"><Icono nombre="izquierda" /> Volver a productos</Link>
      <h1>{id ? `Editar: ${datos?.producto.nombre}` : 'Publicar un producto'}</h1>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
      {id && !aviso && ubicacion.state?.nuevo && <Aviso tipo="exito">Producto creado. Ahora agregue sus fotos más abajo.</Aviso>}

      <form className="tarjeta" onSubmit={guardar} noValidate>
        <h2>1. Datos del producto</h2>
        <div className="cuadricula-2">
          <Campo id="id_emprendedor" etiqueta="Artesano" error={errores.id_emprendedor}>
            <select id="id_emprendedor" value={form.id_emprendedor} onChange={set('id_emprendedor')}>
              <option value="">Elija al artesano…</option>
              {op.artesanos.map((a) => <option key={a.id_emprendedor} value={a.id_emprendedor}>{a.nombre_publico} ({a.codigo})</option>)}
            </select>
          </Campo>
          <Campo id="id_categoria" etiqueta="Categoría" error={errores.id_categoria}>
            <select id="id_categoria" value={form.id_categoria} onChange={set('id_categoria')}>
              <option value="">Sin categoría</option>
              {op.categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <Campo id="nombre" etiqueta="Nombre del producto" ayuda="Por ejemplo: Retablo ayacuchano de tres pisos" error={errores.nombre}>
          <input id="nombre" type="text" value={form.nombre} onChange={set('nombre')} />
        </Campo>
        <div className="cuadricula-2">
          <Campo id="precio" etiqueta="Precio en soles (S/)" ayuda="Solo el número. Por ejemplo: 85" error={errores.precio}>
            <input id="precio" type="number" min="0" step="0.10" inputMode="decimal" value={form.precio} onChange={set('precio')} />
          </Campo>
          <Campo id="stock" etiqueta="Unidades disponibles" ayuda="Cuántas tiene listas para vender." error={errores.stock}>
            <input id="stock" type="number" min="0" step="1" inputMode="numeric" value={form.stock} onChange={set('stock')} />
          </Campo>
        </div>
        <fieldset className="campo">
          <legend className="etiqueta">¿Se hace a pedido?</legend>
          <div className="opciones-fila">
            {opcion('hecho_a_pedido', '0', 'No, ya está hecho', '')}
            {opcion('hecho_a_pedido', '1', 'Sí, se hace a pedido', '')}
          </div>
        </fieldset>
        <Campo id="descripcion" etiqueta="Descripción" ayuda="Tamaño, colores y lo que el cliente debe saber." error={errores.descripcion}>
          <textarea id="descripcion" value={form.descripcion} onChange={set('descripcion')} />
        </Campo>

        <h2 style={{ marginTop: '1.5rem' }}>2. Historia y técnica</h2>
        <Campo id="tecnica" etiqueta="Técnica" ayuda="Por ejemplo: cerámica vidriada, tallado en madera, pan de oro." error={errores.tecnica}>
          <input id="tecnica" type="text" value={form.tecnica} onChange={set('tecnica')} />
        </Campo>
        <Campo id="historia_cultural" etiqueta="La historia detrás de esta pieza" ayuda="Qué significa, de dónde viene, cómo se hace." error={errores.historia_cultural}>
          <textarea id="historia_cultural" value={form.historia_cultural} onChange={set('historia_cultural')} />
        </Campo>
        <fieldset className="campo">
          <legend className="etiqueta">Materiales</legend>
          <div className="opciones-fila">
            {op.materiales.map((m) => (
              <label key={m.id_material} className="opcion">
                <input type="checkbox" checked={form.materiales.includes(m.id_material)} onChange={() => alternarMaterial(m.id_material)} />
                <span><strong>{m.nombre}</strong></span>
              </label>
            ))}
          </div>
          <span className="ayuda" style={{ marginTop: '0.4rem' }}>¿Falta un material? Agréguelo en <Link to={`${RAIZ}/panel/categorias`}>Categorías y materiales</Link>.</span>
        </fieldset>

        <h2 style={{ marginTop: '1.5rem' }}>3. ¿Qué hacemos con el producto?</h2>
        <fieldset className="campo">
          <legend className="oculto-visual">Estado del producto</legend>
          <div className="opciones">
            {opcion('estado', 'publicado', 'Publicarlo', ' Se verá en el marketplace (si el artesano está publicado).')}
            {opcion('estado', 'borrador', 'Guardarlo como borrador', ' Para terminarlo después.')}
            {opcion('estado', 'agotado', 'Marcar como agotado', ' No se mostrará hasta que vuelva a publicarlo.')}
            {opcion('estado', 'oculto', 'Ocultarlo', ' Ya no se mostrará.')}
          </div>
        </fieldset>
        <button type="submit" className="boton boton-ancho" disabled={guardando}>{guardando ? 'Guardando…' : id ? 'Guardar cambios' : 'Crear y seguir con las fotos'}</button>
      </form>

      {id && datos && <Fotos id={id} datos={datos} onListo={setDatos} onError={(e) => setAviso({ tipo: 'error', texto: e.message })} />}

      {id && datos && (
        <section className="tarjeta" style={{ marginTop: '1.5rem' }}>
          <h2>Quitar el producto</h2>
          <p>{datos.en_pedidos ? 'Este producto ya aparece en pedidos: en vez de borrarse, se ocultará.' : 'Se borrará con sus fotos. No se puede deshacer.'}</p>
          <BotonConfirmar pregunta="¿Seguro que quiere quitar este producto?" onConfirmar={borrar} textoSi="Sí, quitar">Quitar producto</BotonConfirmar>
        </section>
      )}
    </div>
  )
}

function Fotos({ id, datos, onListo, onError }) {
  const [subiendo, setSubiendo] = useState(false)
  const imagenes = datos.imagenes

  const subir = async (e) => {
    const archivos = [...(e.target.files || [])]
    if (!archivos.length) return
    const fd = new FormData()
    archivos.forEach((a) => fd.append('fotos[]', a))
    setSubiendo(true)
    try { onListo(await g1Archivos(`/admin/productos/${id}/fotos`, fd)) } catch (err) { onError(err) } finally { setSubiendo(false); e.target.value = '' }
  }
  const accion = async (ruta, method) => {
    try { onListo(await g1(ruta, { method })) } catch (err) { onError(err) }
  }

  return (
    <section className="tarjeta" style={{ marginTop: '1.5rem' }}>
      <h2>4. Fotos ({imagenes.length} de 12)</h2>
      <p>Fotos con buena luz, de frente y de cerca. La foto <strong>principal</strong> es la que se ve en el marketplace.</p>
      <Campo id="fotos" etiqueta="Agregar fotos" ayuda="Puede elegir varias a la vez. Formatos: .jpg, .png o .webp">
        <input id="fotos" type="file" accept={ACEPTA} multiple onChange={subir} disabled={subiendo} />
      </Campo>
      {subiendo && <Cargando texto="Subiendo fotos…" />}
      <div className="galeria">
        {imagenes.map((im) => (
          <figure key={im.id_imagen}>
            <img src={im.url_imagen} alt={im.texto_alternativo} />
            <figcaption>
              {Number(im.es_principal) === 1
                ? <span className="etiqueta-estado estado-verde">Foto principal</span>
                : <button type="button" className="boton boton-secundario boton-chico boton-ancho" onClick={() => accion(`/admin/fotos/${im.id_imagen}/principal`, 'PUT')}>Usar como principal</button>}
              <BotonConfirmar className="boton boton-peligro boton-chico boton-ancho" pregunta="¿Borrar esta foto?" onConfirmar={() => accion(`/admin/fotos/${im.id_imagen}`, 'DELETE')} textoSi="Sí, borrar">Borrar</BotonConfirmar>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
