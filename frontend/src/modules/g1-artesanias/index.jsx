import { lazy, Suspense } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { useAuth } from '../../core/auth/AuthContext'
import { puedeAdministrar, RAIZ } from './api'
import Icono from './componentes/Icono'
import { Cargando } from './componentes/Ui'
import ArtesanoPerfil from './paginas/ArtesanoPerfil'
import Artesanos from './paginas/Artesanos'
import Marketplace from './paginas/Marketplace'
import ProductoDetalle from './paginas/ProductoDetalle'
import './g1.css'

// El panel solo lo descarga quien entra a administrar.
const Panel = lazy(() => import('./panel/Panel'))

/**
 * Módulo G1 · Artesanos Digitales del Cusco (montado en /artesanias/*).
 * Carpeta PROPIEDAD del Grupo 1. Usa del núcleo: login (useAuth), carrito (useCart) y la API.
 */
export default function Modulo() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  // La tienda se ve igual para todos; el enlace solo sirve para volver al inicio estando ya en el panel.
  const admin = puedeAdministrar(user) && pathname.startsWith(`${RAIZ}/panel`)

  return (
    <div className="g1">
      <div className="barra-g1">
        <div className="contenedor barra-fila">
          <Link to={RAIZ} className="marca-g1" aria-label="Artesanos Digitales del Cusco, inicio del módulo">
            <span className="marca-logo" aria-hidden="true">AD</span>
            <span>Artesanos Digitales<small>del Cusco</small></span>
          </Link>
          <nav className="nav-g1" aria-label="Secciones de Artesanías">
            <NavLink to={RAIZ} end><Icono nombre="tienda" /> Marketplace</NavLink>
            <NavLink to={`${RAIZ}/artesanos`}><Icono nombre="usuarios" /> Artesanos</NavLink>
            {admin && <NavLink to={`${RAIZ}/panel`}><Icono nombre="herramienta" /> Administrar</NavLink>}
          </nav>
        </div>
      </div>

      <div className="contenedor">
        <Suspense fallback={<div className="pagina"><Cargando /></div>}>
          <Routes>
            <Route index element={<Marketplace />} />
            <Route path="producto/:id" element={<ProductoDetalle />} />
            <Route path="artesanos" element={<Artesanos />} />
            <Route path="artesanos/:slug" element={<ArtesanoPerfil />} />
            <Route path="panel/*" element={<Panel />} />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  )
}

function NoEncontrado() {
  return (
    <div className="pagina tarjeta vacio">
      <h1>No encontramos esta página</h1>
      <Link to={RAIZ} className="boton">Volver al marketplace</Link>
    </div>
  )
}
