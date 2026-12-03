import { useState } from 'react'
import { Link } from 'react-router'
import { erroresCampos, fecha, g1, RAIZ, TIPOS_EVENTO } from '../api'
import Icono from '../componentes/Icono'
import { Aviso, BotonConfirmar, Campo, Cargando, useDatos } from '../componentes/Ui'

const VACIO = { id_emprendedor: '', tipo: 'feria', titulo: '', descripcion: '', fecha_inicio: '', fecha_fin: '', lugar: '' }
const aInput = (v) => (v ? String(v).replace(' ', 'T').slice(0, 16) : '')

/** Ferias, visitas y talleres donde encontrar a los artesanos. */
export default function Eventos() {
  const { datos, error, cargando, setDatos } = useDatos(() => g1('/admin/eventos'), [])
  const { datos: op } = useDatos(() => g1('/admin/opciones'), [])
  const [form, setForm] = useState(VACIO)
  const [editando, setEditando] = useState(null)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    setErrores({})
    const body = { ...form, id_emprendedor: form.id_emprendedor ? Number(form.id_emprendedor) : null, fecha_fin: form.fecha_fin || null }
    try {
      setDatos(await g1(editando ? `/admin/eventos/${editando}` : '/admin/eventos', { method: editando ? 'PUT' : 'POST', body }))
      setAviso({ tipo: 'exito', texto: editando ? 'Evento guardado.' : 'Evento agregado.' })
      setForm(VACIO)
      setEditando(null)
    } catch (err) {
      setErrores(erroresCampos(err))
      setAviso({ tipo: 'error', texto: err.errors ? 'Revise los campos marcados en rojo.' : err.message })
    }
  }

  const editar = (ev) => {
    setEditando(ev.id_evento)
    setForm({
      id_emprendedor: ev.id_emprendedor ? String(ev.id_emprendedor) : '', tipo: ev.tipo, titulo: ev.titulo,
      descripcion: ev.descripcion || '', fecha_inicio: aInput(ev.fecha_inicio), fecha_fin: aInput(ev.fecha_fin), lugar: ev.lugar || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const borrar = async (idEv) => {
    try { setDatos(await g1(`/admin/eventos/${idEv}`, { method: 'DELETE' })); setAviso({ tipo: 'exito', texto: 'Evento borrado.' }) } catch (err) { setAviso({ tipo: 'error', texto: err.message }) }
  }

  if (cargando) return <div className="pagina"><Cargando /></div>

  return (
    <div className="pagina" style={{ maxWidth: 900 }}>
      <Link to={`${RAIZ}/panel`} className="volver"><Icono nombre="izquierda" /> Volver al panel</Link>
      <h1>Ferias y eventos</h1>
      <p className="texto-2">Se muestran en el perfil del artesano mientras no hayan pasado.</p>
      <Aviso tipo="error">{error?.message}</Aviso>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}

      <form className="tarjeta" style={{ marginBottom: '1.25rem' }} onSubmit={guardar} noValidate>
        <h2>{editando ? 'Editar evento' : 'Nuevo evento'}</h2>
        <div className="cuadricula-2">
          <Campo id="ev-tipo" etiqueta="Tipo" error={errores.tipo}>
            <select id="ev-tipo" value={form.tipo} onChange={set('tipo')}>
              {Object.entries(TIPOS_EVENTO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </Campo>
          <Campo id="ev-artesano" etiqueta="Artesano" ayuda="Déjelo vacío si es un evento de todo el módulo." error={errores.id_emprendedor}>
            <select id="ev-artesano" value={form.id_emprendedor} onChange={set('id_emprendedor')}>
              <option value="">Todo el módulo</option>
              {(op?.artesanos || []).map((a) => <option key={a.id_emprendedor} value={a.id_emprendedor}>{a.nombre_publico}</option>)}
            </select>
          </Campo>
        </div>
        <Campo id="ev-titulo" etiqueta="Título" ayuda="Por ejemplo: Feria Santurantikuy" error={errores.titulo}>
          <input id="ev-titulo" type="text" value={form.titulo} onChange={set('titulo')} />
        </Campo>
        <div className="cuadricula-2">
          <Campo id="ev-inicio" etiqueta="Inicio (fecha y hora)" error={errores.fecha_inicio}>
            <input id="ev-inicio" type="datetime-local" value={form.fecha_inicio} onChange={set('fecha_inicio')} />
          </Campo>
          <Campo id="ev-fin" etiqueta="Fin (opcional)" error={errores.fecha_fin}>
            <input id="ev-fin" type="datetime-local" value={form.fecha_fin} onChange={set('fecha_fin')} />
          </Campo>
        </div>
        <Campo id="ev-lugar" etiqueta="Lugar" ayuda="Nunca el domicilio del artesano." error={errores.lugar}>
          <input id="ev-lugar" type="text" value={form.lugar} onChange={set('lugar')} />
        </Campo>
        <Campo id="ev-desc" etiqueta="Descripción (opcional)" error={errores.descripcion}>
          <textarea id="ev-desc" style={{ minHeight: 90 }} value={form.descripcion} onChange={set('descripcion')} />
        </Campo>
        <div className="botones">
          <button type="submit" className="boton">{editando ? 'Guardar cambios' : 'Agregar evento'}</button>
          {editando && <button type="button" className="boton boton-secundario" onClick={() => { setEditando(null); setForm(VACIO) }}>Cancelar</button>}
        </div>
      </form>

      <div className="lista">
        {(datos?.eventos || []).length === 0 && <div className="tarjeta vacio"><p>Todavía no hay eventos.</p></div>}
        {(datos?.eventos || []).map((ev) => (
          <div key={ev.id_evento} className="tarjeta fila-item">
            <div className="datos">
              <strong>{TIPOS_EVENTO[ev.tipo]}: {ev.titulo}</strong>
              <div className="texto-2">{fecha(ev.fecha_inicio)}{ev.fecha_fin ? ` al ${fecha(ev.fecha_fin)}` : ''}{ev.lugar ? ` · ${ev.lugar}` : ''}</div>
              <div className="texto-2">{ev.nombre_publico || 'Todo el módulo'}</div>
            </div>
            <button type="button" className="boton boton-secundario boton-chico" onClick={() => editar(ev)}>Editar</button>
            <BotonConfirmar className="boton boton-peligro boton-chico" pregunta="¿Borrar este evento?" onConfirmar={() => borrar(ev.id_evento)} textoSi="Sí, borrar">Borrar</BotonConfirmar>
          </div>
        ))}
      </div>
    </div>
  )
}
