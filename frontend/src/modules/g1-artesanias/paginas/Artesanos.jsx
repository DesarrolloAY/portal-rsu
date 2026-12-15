import { Link } from 'react-router'
import { g1, RAIZ } from '../api'
import { Avatar, Aviso, Cargando, useDatos } from '../componentes/Ui'

/** Lista de artesanos del módulo, cada uno con su portada y foto. */
export default function Artesanos() {
  const { datos, error, cargando } = useDatos(() => g1('/artesanos'), [])

  return (
    <div className="pagina">
      <h1>Artesanos</h1>
      <p className="texto-2">Conozca a quienes hacen cada pieza y la historia de su oficio.</p>
      {cargando && <Cargando />}
      <Aviso tipo="error">{error?.message}</Aviso>
      {datos && datos.artesanos.length === 0 && (
        <div className="tarjeta vacio"><p>Pronto conocerá aquí a nuestros artesanos.</p></div>
      )}
      <div className="cuadricula">
        {(datos?.artesanos || []).map((a) => (
          <Link key={a.id_emprendedor} to={`${RAIZ}/artesanos/${a.slug}`} className="artesano-card">
            <div className="portada-mini">{a.portada && <img src={a.portada} alt="" />}</div>
            <Avatar foto={a.foto_perfil} nombre={a.nombre_publico} />
            <div className="cuerpo">
              <strong style={{ fontSize: '1.1rem' }}>{a.nombre_publico}</strong>
              <div className="texto-2">{a.nombre_emprendimiento}</div>
              <div className="texto-2" style={{ fontSize: '0.9rem' }}>{a.total_productos} pieza(s)</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
