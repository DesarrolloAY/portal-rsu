import { Link } from 'react-router'
import { ESTADOS_ARTESANO, g1, RAIZ } from '../api'
import Icono from '../componentes/Icono'
import { Avatar, Aviso, Cargando, Estado, useDatos } from '../componentes/Ui'

/** Lista de los artesanos del bloque con su estado y consentimiento. */
export default function ArtesanosAdmin() {
  const { datos, error, cargando } = useDatos(() => g1('/admin/artesanos'), [])

  return (
    <div className="pagina">
      <Link to={`${RAIZ}/panel`} className="volver"><Icono nombre="izquierda" /> Volver al panel</Link>
      <h1>Artesanos</h1>
      <p className="texto-2">Para que un artesano aparezca en el portal: complete su perfil, registre su consentimiento firmado y luego publíquelo.</p>
      {cargando && <Cargando />}
      <Aviso tipo="error">{error?.message}</Aviso>
      <div className="lista">
        {(datos?.artesanos || []).map((a) => (
          <div key={a.id_emprendedor} className="tarjeta fila-item">
            <Avatar foto={a.foto_perfil} nombre={a.nombre_publico} className="avatar avatar-mediano" />
            <div className="datos">
              <strong style={{ fontSize: '1.1rem' }}>{a.nombre_publico}</strong>
              <div className="texto-2">{a.codigo} · {a.nombre_emprendimiento} · {a.total_productos} producto(s)</div>
              <div className="botones" style={{ margin: '0.4rem 0 0' }}>
                <Estado mapa={ESTADOS_ARTESANO} estado={a.estado} />
                {Number(a.publica_nombre) === 1
                  ? <span className="etiqueta-estado estado-verde">Consentimiento vigente</span>
                  : <span className="etiqueta-estado estado-rojo">Sin consentimiento</span>}
              </div>
            </div>
            <Link to={`${RAIZ}/panel/artesanos/${a.id_emprendedor}`} className="boton boton-secundario"><Icono nombre="editar" /> Editar</Link>
          </div>
        ))}
      </div>
    </div>
  )
}
