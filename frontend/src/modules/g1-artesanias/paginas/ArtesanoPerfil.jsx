import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { fecha, g1, RAIZ, TIPOS_EVENTO } from '../api'
import Icono from '../componentes/Icono'
import ProductoCardG1 from '../componentes/ProductoCardG1'
import { Avatar, Aviso, Cargando, useDatos } from '../componentes/Ui'

const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

/** Perfil público del artesano, tipo red social: portada, foto, pestañas. */
export default function ArtesanoPerfil() {
  const { slug } = useParams()
  const [pestana, setPestana] = useState('productos')
  const { datos, error, cargando } = useDatos(() => g1(`/artesanos/${slug}`), [slug])

  if (cargando) return <div className="pagina"><Cargando /></div>
  if (error) {
    return (
      <div className="pagina">
        <Aviso tipo="error">{error.status === 404 ? 'Este artesano no está disponible.' : error.message}</Aviso>
        <Link to={`${RAIZ}/artesanos`} className="boton boton-secundario">Ver artesanos</Link>
      </div>
    )
  }

  const { artesano: a, galeria, productos, eventos, ubicaciones, horarios } = datos
  const whatsapp = a.telefono_whatsapp ? `https://wa.me/51${a.telefono_whatsapp}?text=${encodeURIComponent(`Hola ${a.nombre_publico}, vi su perfil en el Portal RSU y quisiera hacerle una consulta.`)}` : null
  const PESTANAS = [['productos', 'Productos'], ['fotos', 'Fotos'], ['info', 'Información']]

  return (
    <div className="pagina" style={{ paddingTop: 0 }}>
      <section className="perfil-cabecera">
        <div className="perfil-portada">{a.portada && <img src={a.portada} alt="" />}</div>
        <div className="perfil-datos">
          <Avatar foto={a.foto_perfil} nombre={a.nombre_publico} className="avatar avatar-perfil" />
          <div className="perfil-nombre">
            <h1>{a.nombre_publico}</h1>
            <p>{a.nombre_emprendimiento}</p>
            <p>{productos.length} pieza(s){eventos.length > 0 ? ` · ${eventos.length} feria(s) o evento(s) próximos` : ''}</p>
          </div>
          {whatsapp && (
            <div className="perfil-acciones">
              <a className="boton boton-whatsapp" href={whatsapp} target="_blank" rel="noreferrer"><Icono nombre="whatsapp" /> Escribirle por WhatsApp</a>
            </div>
          )}
        </div>
        <div className="pestanas" role="tablist">
          {PESTANAS.map(([k, t]) => (
            <button key={k} type="button" role="tab" aria-selected={pestana === k} onClick={() => setPestana(k)}>{t}</button>
          ))}
        </div>
      </section>

      <div className="perfil-cuerpo">
        <div>
          <div className="tarjeta">
            <h2>Presentación</h2>
            {a.descripcion && <p className="texto-largo">{a.descripcion}</p>}
            <div className="intro-item"><Icono nombre="tienda" /> <span>{productos.length} pieza(s) a la venta</span></div>
            {ubicaciones.map((u, i) => (
              <div key={i} className="intro-item"><Icono nombre="ubicacion" /> <span><strong>{u.nombre_lugar}</strong>{u.distrito ? `, ${u.distrito}` : ''}</span></div>
            ))}
            {galeria.length > 0 && (
              <>
                <hr className="separador" />
                <h2>Fotos</h2>
                <div className="fotos-mini">{galeria.slice(0, 6).map((g) => <img key={g.id_galeria} src={g.url_imagen} alt={g.texto_alternativo} />)}</div>
              </>
            )}
          </div>
          {eventos.length > 0 && (
            <div className="tarjeta" style={{ marginTop: '1.25rem' }}>
              <h2>Dónde encontrarlo</h2>
              <div className="lista">{eventos.map((e) => <Evento key={e.id_evento} evento={e} />)}</div>
            </div>
          )}
        </div>

        <div>
          {pestana === 'productos' && (
            productos.length === 0
              ? <div className="tarjeta vacio"><p>Pronto verá aquí sus piezas.</p></div>
              : <div className="cuadricula">{productos.map((p) => <ProductoCardG1 key={p.id_item} producto={p} />)}</div>
          )}
          {pestana === 'fotos' && (
            galeria.length === 0
              ? <div className="tarjeta vacio"><p>Todavía no hay fotos del taller.</p></div>
              : <div className="galeria">{galeria.map((g) => <figure key={g.id_galeria}><img src={g.url_imagen} alt={g.texto_alternativo} /></figure>)}</div>
          )}
          {pestana === 'info' && (
            <div className="tarjeta">
              <h2>Su historia</h2>
              <p className="texto-largo">{a.historia || 'Pronto contaremos aquí su historia.'}</p>
              {horarios.length > 0 && (
                <>
                  <h3>Horario de atención</h3>
                  <ul>{horarios.map((h, i) => <li key={i}>{DIAS[h.dia_semana]}: {h.hora_inicio.slice(0, 5)} a {h.hora_fin.slice(0, 5)}</li>)}</ul>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Evento({ evento: e }) {
  const inicio = new Date(String(e.fecha_inicio).replace(' ', 'T'))
  return (
    <div className="evento">
      <div className="dia" aria-hidden="true">
        <span>{inicio.toLocaleDateString('es-PE', { month: 'short' })}</span>
        <strong>{inicio.getDate()}</strong>
      </div>
      <div>
        <strong>{TIPOS_EVENTO[e.tipo]}: {e.titulo}</strong>
        <div className="dato-fila"><Icono nombre="calendario" /> {fecha(e.fecha_inicio)}{e.fecha_fin ? ` al ${fecha(e.fecha_fin)}` : ''}</div>
        {e.lugar && <div className="dato-fila"><Icono nombre="ubicacion" /> {e.lugar}</div>}
      </div>
    </div>
  )
}
