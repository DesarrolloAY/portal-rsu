import { Link } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import { g1, RAIZ } from '../api'
import Icono from '../componentes/Icono'
import { Aviso, useDatos } from '../componentes/Ui'

/** Portada del panel: cifras del módulo y accesos grandes. */
export default function PanelInicio() {
  const { user } = useAuth()
  const { datos: r, error } = useDatos(() => g1('/admin/resumen'), [])
  const B = `${RAIZ}/panel`

  const opciones = [
    ['mensaje', 'Pedidos', `${B}/pedidos`, r ? <><span className="contador">{r.pedidos_nuevos}</span> enviados por WhatsApp</> : 'Ver pedidos del módulo'],
    ['usuarios', 'Artesanos', `${B}/artesanos`, r ? `${r.artesanos_publicados} publicados de ${r.artesanos_total}` : 'Perfiles y consentimiento'],
    ['caja', 'Productos', `${B}/productos`, r ? `${r.productos_publicados} publicados · ${r.productos_borrador} en borrador` : 'Piezas del catálogo'],
    ['mas', 'Publicar un producto', `${B}/productos/nuevo`, 'Con fotos, historia y materiales'],
    ['calendario', 'Ferias y eventos', `${B}/eventos`, r ? `${r.eventos_proximos} próximo(s)` : 'Dónde encontrar a los artesanos'],
    ['etiqueta', 'Categorías y materiales', `${B}/categorias`, 'Para ordenar el marketplace'],
  ]

  return (
    <div className="pagina">
      <div className="encabezado">
        <h1>Hola, {user?.name}</h1>
        <Link to={RAIZ} className="boton boton-secundario boton-chico"><Icono nombre="ojo" /> Ver el marketplace</Link>
      </div>
      <Aviso tipo="error">{error?.message}</Aviso>
      {r && r.artesanos_sin_consentimiento > 0 && (
        <Aviso tipo="alerta">
          {r.artesanos_sin_consentimiento} artesano(s) todavía no tienen su consentimiento registrado. Sin él no pueden aparecer en el portal.{' '}
          <Link to={`${B}/artesanos`}>Revisar ahora</Link>
        </Aviso>
      )}
      <div className="panel-menu">
        {opciones.map(([icono, titulo, ruta, sub]) => (
          <Link key={ruta} to={ruta} className="panel-boton">
            <span className="icono-caja"><Icono nombre={icono} /></span>
            <span><strong>{titulo}</strong><span className="sub">{sub}</span></span>
          </Link>
        ))}
      </div>
    </div>
  )
}
