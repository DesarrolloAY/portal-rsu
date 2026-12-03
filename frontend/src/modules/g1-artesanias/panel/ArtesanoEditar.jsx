import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { erroresCampos, ESTADOS_ARTESANO, fecha, g1, g1Archivos, RAIZ } from '../api'
import Icono from '../componentes/Icono'
import { Avatar, Aviso, BotonConfirmar, Campo, Cargando, Estado, useDatos } from '../componentes/Ui'

const ACEPTA = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'
const hoy = () => new Date().toISOString().slice(0, 10)

/** Ficha del artesano: datos, foto, consentimiento, publicación y galería. */
export default function ArtesanoEditar() {
  const { id } = useParams()
  const { datos, error, cargando, setDatos } = useDatos(() => g1(`/admin/artesanos/${id}`), [id])
  const [aviso, setAviso] = useState(null)

  if (cargando) return <div className="pagina"><Cargando /></div>
  if (error) return <div className="pagina"><Aviso tipo="error">{error.message}</Aviso></div>

  const actualizar = (nuevo, texto) => {
    setDatos(nuevo)
    setAviso(texto ? { tipo: 'exito', texto } : null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const fallo = (e) => { setAviso({ tipo: 'error', texto: e.message }); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const { artesano: a, consentimiento: c } = datos

  return (
    <div className="pagina" style={{ maxWidth: 900 }}>
      <Link to={`${RAIZ}/panel/artesanos`} className="volver"><Icono nombre="izquierda" /> Volver a artesanos</Link>
      <div className="encabezado">
        <h1>{a.nombre_publico}</h1>
        <Estado mapa={ESTADOS_ARTESANO} estado={a.estado} />
      </div>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}

      <Publicacion a={a} c={c} onListo={actualizar} onError={fallo} />
      <Datos a={a} onListo={actualizar} />
      <FotoPerfil a={a} onListo={actualizar} onError={fallo} />
      <Consentimiento id={id} datos={datos} onListo={actualizar} onError={fallo} />
      <Galeria id={id} galeria={datos.galeria} onListo={actualizar} onError={fallo} />
    </div>
  )
}

function Publicacion({ a, c, onListo, onError }) {
  const cambiar = async (estado, texto) => {
    try { onListo(await g1(`/admin/artesanos/${a.id_emprendedor}/estado`, { method: 'PUT', body: { estado } }), texto) } catch (e) { onError(e) }
  }
  const tieneConsentimiento = Number(c?.publica_nombre) === 1

  return (
    <section className="tarjeta" style={{ marginBottom: '1.25rem' }}>
      <h2>¿Se muestra en el portal?</h2>
      {a.estado === 'publicado' ? (
        <>
          <p>Sí. Su perfil y sus productos publicados se ven en el marketplace.</p>
          <BotonConfirmar pregunta="¿Ocultar a este artesano? Su perfil y productos dejarán de verse." onConfirmar={() => cambiar('despublicado', 'El artesano quedó oculto.')} textoSi="Sí, ocultar">Ocultar del portal</BotonConfirmar>
        </>
      ) : (
        <>
          <p>No. {tieneConsentimiento ? 'Ya tiene consentimiento vigente: puede publicarlo.' : 'Primero registre su consentimiento firmado (más abajo).'}</p>
          <button type="button" className="boton boton-verde" disabled={!tieneConsentimiento} onClick={() => cambiar('publicado', '¡Listo! El artesano ya se muestra en el portal.')}>
            <Icono nombre="check" /> Publicar en el portal
          </button>
        </>
      )}
      {a.estado !== 'suspendido' && a.estado !== 'publicado' && a.estado !== 'borrador' && (
        <p style={{ marginTop: '0.75rem' }}><button type="button" className="enlace-boton" onClick={() => cambiar('borrador', 'Volvió a borrador.')}>Volver a borrador</button></p>
      )}
      {a.estado === 'suspendido'
        ? <p style={{ marginTop: '0.75rem' }}><button type="button" className="enlace-boton" onClick={() => cambiar('despublicado', 'Se quitó la suspensión.')}>Quitar la suspensión</button></p>
        : <div style={{ marginTop: '0.75rem' }}><BotonConfirmar className="boton boton-peligro boton-chico" pregunta="¿Dar de baja (suspender) a este artesano?" onConfirmar={() => cambiar('suspendido', 'El artesano fue dado de baja.')} textoSi="Sí, dar de baja">Dar de baja</BotonConfirmar></div>}
    </section>
  )
}

function Datos({ a, onListo }) {
  const [form, setForm] = useState({})
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    setForm({
      nombre_publico: a.nombre_publico || '',
      nombre_emprendimiento: a.nombre_emprendimiento || '',
      telefono_whatsapp: a.telefono_whatsapp || '',
      descripcion: a.descripcion || '',
      historia: a.historia || '',
    })
  }, [a])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const guardar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setErrores({})
    try {
      onListo(await g1(`/admin/artesanos/${a.id_emprendedor}`, { method: 'PUT', body: { ...form, telefono_whatsapp: form.telefono_whatsapp || null } }), 'Datos guardados.')
    } catch (err) {
      setErrores(erroresCampos(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form className="tarjeta" style={{ marginBottom: '1.25rem' }} onSubmit={guardar} noValidate>
      <h2>Datos del perfil</h2>
      <p className="texto-2">Código RSU: {a.codigo}. No escriba DNI, edad ni domicilio.</p>
      <div className="cuadricula-2">
        <Campo id="nombre_publico" etiqueta="Nombre del artesano" ayuda="Como quiere que lo conozcan." error={errores.nombre_publico}>
          <input id="nombre_publico" type="text" value={form.nombre_publico || ''} onChange={set('nombre_publico')} />
        </Campo>
        <Campo id="nombre_emprendimiento" etiqueta="Nombre del taller o emprendimiento" error={errores.nombre_emprendimiento}>
          <input id="nombre_emprendimiento" type="text" value={form.nombre_emprendimiento || ''} onChange={set('nombre_emprendimiento')} />
        </Campo>
      </div>
      <Campo id="telefono_whatsapp" etiqueta="Celular de WhatsApp" ayuda="9 dígitos, empieza con 9. A este número llegan los pedidos." error={errores.telefono_whatsapp}>
        <input id="telefono_whatsapp" type="tel" inputMode="numeric" maxLength={9} value={form.telefono_whatsapp || ''} onChange={set('telefono_whatsapp')} />
      </Campo>
      <Campo id="descripcion" etiqueta="Presentación corta" ayuda="Una o dos frases sobre su trabajo." error={errores.descripcion}>
        <textarea id="descripcion" style={{ minHeight: 90 }} value={form.descripcion || ''} onChange={set('descripcion')} />
      </Campo>
      <Campo id="historia" etiqueta="Su historia" ayuda="Cómo aprendió el oficio, su familia, su comunidad." error={errores.historia}>
        <textarea id="historia" value={form.historia || ''} onChange={set('historia')} />
      </Campo>
      <button type="submit" className="boton boton-ancho" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar datos'}</button>
    </form>
  )
}

function FotoPerfil({ a, onListo, onError }) {
  const [subiendo, setSubiendo] = useState(false)
  const subir = async (e) => {
    const archivo = e.target.files?.[0]
    if (!archivo) return
    const fd = new FormData()
    fd.append('foto', archivo)
    setSubiendo(true)
    try { onListo(await g1Archivos(`/admin/artesanos/${a.id_emprendedor}/foto`, fd), 'Foto actualizada.') } catch (err) { onError(err) } finally { setSubiendo(false); e.target.value = '' }
  }
  return (
    <section className="tarjeta fila-item" style={{ marginBottom: '1.25rem' }}>
      <Avatar foto={a.foto_perfil} nombre={a.nombre_publico} className="avatar avatar-perfil" />
      <div className="datos">
        <h2>Foto de perfil</h2>
        <Campo id="foto" etiqueta="Cambiar foto" ayuda="Una foto de su cara, con buena luz. Formatos: .jpg, .png o .webp">
          <input id="foto" type="file" accept={ACEPTA} onChange={subir} disabled={subiendo} />
        </Campo>
        {subiendo && <Cargando texto="Subiendo la foto…" />}
      </div>
    </section>
  )
}

function Consentimiento({ id, datos, onListo, onError }) {
  const vacio = { publica_nombre: '1', publica_foto: '1', publica_whatsapp: '1', fecha_otorgado: hoy(), observacion: '' }
  const [form, setForm] = useState(vacio)
  const [evidencia, setEvidencia] = useState(null)
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const c = datos.consentimiento
  const si = (v) => (Number(v) === 1 ? 'Sí' : 'No')

  const registrar = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (evidencia) fd.append('evidencia', evidencia)
    setGuardando(true)
    setErrores({})
    try {
      onListo(await g1Archivos(`/admin/artesanos/${id}/consentimiento`, fd), 'Consentimiento registrado.')
      setForm(vacio)
      setEvidencia(null)
    } catch (err) {
      setErrores(erroresCampos(err))
      if (!err.errors) onError(err)
    } finally {
      setGuardando(false)
    }
  }

  const revocar = async (idC) => {
    try { onListo(await g1(`/admin/consentimientos/${idC}/revocar`, { method: 'PUT' }), 'Consentimiento revocado. Si estaba publicado, el artesano se ocultó.') } catch (err) { onError(err) }
  }

  const opcion = (nombre, texto) => (
    <fieldset className="campo">
      <legend className="etiqueta">{texto}</legend>
      <div className="opciones-fila">
        {[['1', 'Sí autoriza'], ['0', 'No autoriza']].map(([v, t]) => (
          <label key={v} className="opcion">
            <input type="radio" name={nombre} value={v} checked={form[nombre] === v} onChange={() => setForm((f) => ({ ...f, [nombre]: v }))} />
            <span><strong>{t}</strong></span>
          </label>
        ))}
      </div>
    </fieldset>
  )

  return (
    <section className="tarjeta" style={{ marginBottom: '1.25rem' }}>
      <h2>Consentimiento de publicación</h2>
      {c ? (
        <Aviso tipo={Number(c.publica_nombre) === 1 ? 'exito' : 'alerta'}>
          Vigente desde el {fecha(c.fecha_otorgado)}. Nombre: {si(c.publica_nombre)} · Foto: {si(c.publica_foto)} · WhatsApp: {si(c.publica_whatsapp)}.
          {Number(c.publica_whatsapp) !== 1 && ' Sin autorizar el WhatsApp no podrá recibir pedidos.'}
        </Aviso>
      ) : (
        <Aviso tipo="alerta">No tiene consentimiento registrado. Sin él no puede aparecer en el portal.</Aviso>
      )}

      <form onSubmit={registrar} noValidate>
        <h3>Registrar un formato firmado</h3>
        {opcion('publica_nombre', '¿Autoriza mostrar su nombre?')}
        {opcion('publica_foto', '¿Autoriza mostrar su foto?')}
        {opcion('publica_whatsapp', '¿Autoriza mostrar su WhatsApp y recibir pedidos?')}
        <div className="cuadricula-2">
          <Campo id="fecha_otorgado" etiqueta="Fecha de firma" error={errores.fecha_otorgado}>
            <input id="fecha_otorgado" type="date" max={hoy()} value={form.fecha_otorgado} onChange={(e) => setForm((f) => ({ ...f, fecha_otorgado: e.target.value }))} />
          </Campo>
          <Campo id="evidencia" etiqueta="Escaneo del formato (opcional)" ayuda="PDF o foto. Se guarda en privado." error={errores.evidencia}>
            <input id="evidencia" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => setEvidencia(e.target.files?.[0] || null)} />
          </Campo>
        </div>
        <Campo id="observacion" etiqueta="Observación (opcional)" error={errores.observacion}>
          <input id="observacion" type="text" value={form.observacion} onChange={(e) => setForm((f) => ({ ...f, observacion: e.target.value }))} />
        </Campo>
        <button type="submit" className="boton" disabled={guardando}><Icono nombre="escudo" /> {guardando ? 'Guardando…' : 'Registrar consentimiento'}</button>
      </form>

      {datos.consentimientos.length > 0 && (
        <>
          <hr className="separador" />
          <h3>Historial</h3>
          <table className="tabla">
            <thead><tr><th>Firmado</th><th>Nombre / Foto / WhatsApp</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {datos.consentimientos.map((x) => (
                <tr key={x.id_consentimiento}>
                  <td>{fecha(x.fecha_otorgado)}</td>
                  <td>{si(x.publica_nombre)} / {si(x.publica_foto)} / {si(x.publica_whatsapp)}</td>
                  <td>{x.fecha_revocado ? `Revocado el ${fecha(x.fecha_revocado)}` : 'Activo'}</td>
                  <td>{!x.fecha_revocado && (
                    <BotonConfirmar className="boton boton-peligro boton-chico" pregunta="¿Revocar este consentimiento? Si era el vigente, el artesano se ocultará." onConfirmar={() => revocar(x.id_consentimiento)} textoSi="Sí, revocar">Revocar</BotonConfirmar>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}

function Galeria({ id, galeria, onListo, onError }) {
  const [subiendo, setSubiendo] = useState(false)
  const subir = async (e) => {
    const archivos = [...(e.target.files || [])]
    if (!archivos.length) return
    const fd = new FormData()
    archivos.forEach((a) => fd.append('fotos[]', a))
    setSubiendo(true)
    try { onListo(await g1Archivos(`/admin/artesanos/${id}/galeria`, fd), 'Fotos agregadas.') } catch (err) { onError(err) } finally { setSubiendo(false); e.target.value = '' }
  }
  const accion = async (ruta, method, texto) => {
    try { onListo(await g1(ruta, { method }), texto) } catch (err) { onError(err) }
  }

  return (
    <section className="tarjeta">
      <h2>Fotos del taller ({galeria.length} de 30)</h2>
      <p>Fotos de su taller, su comunidad y su trabajo. La marcada como <strong>portada</strong> se ve arriba de su perfil.</p>
      <Campo id="galeria" etiqueta="Agregar fotos" ayuda="Puede elegir varias a la vez. Formatos: .jpg, .png o .webp">
        <input id="galeria" type="file" accept={ACEPTA} multiple onChange={subir} disabled={subiendo} />
      </Campo>
      {subiendo && <Cargando texto="Subiendo fotos…" />}
      <div className="galeria">
        {galeria.map((g) => (
          <figure key={g.id_galeria}>
            <img src={g.url_imagen} alt={g.texto_alternativo} />
            <figcaption>
              {Number(g.es_portada) === 1
                ? <span className="etiqueta-estado estado-verde">Portada</span>
                : <button type="button" className="boton boton-secundario boton-chico boton-ancho" onClick={() => accion(`/admin/galeria/${g.id_galeria}/portada`, 'PUT', 'Portada cambiada.')}>Usar como portada</button>}
              <BotonConfirmar className="boton boton-peligro boton-chico boton-ancho" pregunta="¿Borrar esta foto?" onConfirmar={() => accion(`/admin/galeria/${g.id_galeria}`, 'DELETE', 'Foto borrada.')} textoSi="Sí, borrar">Borrar</BotonConfirmar>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
