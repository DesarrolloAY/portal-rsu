import { Route, Routes } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import { puedeAdministrar } from '../api'
import Icono from '../componentes/Icono'
import { Cargando } from '../componentes/Ui'
import ArtesanoEditar from './ArtesanoEditar'
import ArtesanosAdmin from './ArtesanosAdmin'
import Categorias from './Categorias'
import Eventos from './Eventos'
import PanelInicio from './PanelInicio'
import Pedidos from './Pedidos'
import ProductoForm from './ProductoForm'
import ProductosAdmin from './ProductosAdmin'

/** Panel del administrador del módulo (superadmin o admin_g1). Usa el login único del portal. */
export default function Panel() {
  const { user, cargando, abrirLogin } = useAuth()

  if (cargando) return <div className="pagina"><Cargando /></div>

  if (!user) {
    return (
      <div className="pagina tarjeta vacio">
        <Icono nombre="escudo" className="icono" />
        <h1>Administración de Artesanías</h1>
        <p>Para entrar, inicie sesión con la cuenta de administrador del módulo.</p>
        <button type="button" className="boton" onClick={() => abrirLogin('Ingrese con la cuenta de administrador de Artesanías.')}>Iniciar sesión</button>
      </div>
    )
  }

  if (!puedeAdministrar(user)) {
    return (
      <div className="pagina tarjeta vacio">
        <h1>Sin permiso</h1>
        <p>Su cuenta no administra el módulo de Artesanías.</p>
      </div>
    )
  }

  return (
    <Routes>
      <Route index element={<PanelInicio />} />
      <Route path="artesanos" element={<ArtesanosAdmin />} />
      <Route path="artesanos/:id" element={<ArtesanoEditar />} />
      <Route path="productos" element={<ProductosAdmin />} />
      <Route path="productos/nuevo" element={<ProductoForm />} />
      <Route path="productos/:id" element={<ProductoForm />} />
      <Route path="categorias" element={<Categorias />} />
      <Route path="eventos" element={<Eventos />} />
      <Route path="pedidos" element={<Pedidos />} />
    </Routes>
  )
}
