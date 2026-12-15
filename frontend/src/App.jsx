import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './core/auth/AuthContext'
import CartDrawerWhatsApp from './core/components/CartDrawerWhatsApp'
import FloatingSupportWidget from './core/components/FloatingSupportWidget'
import Footer from './core/components/Footer'
import LoginModalAmazon from './core/components/LoginModalAmazon'
import NavbarAmazon from './core/components/NavbarAmazon'
import { inicioAdmin, puedeVer } from './core/config/admin'
import AdminInicio from './core/pages/AdminInicio'
import AdminWhatsApp from './core/pages/AdminWhatsApp'
import BuscarPage from './core/pages/BuscarPage'
import HomeIndex from './core/pages/HomeIndex'
import MisPedidos from './core/pages/MisPedidos'
import NoEncontrado from './core/pages/NoEncontrado'

// Archivo del NÚCLEO (G7). Cada módulo se carga bajo demanda desde su propia carpeta.
const G1 = lazy(() => import('./modules/g1-artesanias'))
const G2 = lazy(() => import('./modules/g2-gastronomia'))
const G3 = lazy(() => import('./modules/g3-munecas'))
const G4 = lazy(() => import('./modules/g4-textiles'))
const G5 = lazy(() => import('./modules/g5-recreacion'))
const G6 = lazy(() => import('./modules/g6-naturales'))

export default function App() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  // El admin de un módulo no navega por los demás: se le devuelve a su panel.
  const fueraDeSuModulo = !puedeVer(user, pathname)

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Saltar al contenido</a>
      <NavbarAmazon />
      <main id="contenido" className="flex-1">
        <Suspense fallback={<p className="p-10 text-center text-lg">Cargando...</p>}>
          {fueraDeSuModulo ? <Navigate to={inicioAdmin(user)} replace /> : (
          <Routes>
            <Route path="/admin" element={<AdminInicio />} />
            <Route path="/admin/whatsapp/:slug" element={<AdminWhatsApp />} />
            <Route path="/" element={<HomeIndex />} />
            <Route path="/buscar" element={<BuscarPage />} />
            <Route path="/mis-pedidos" element={<MisPedidos />} />
            <Route path="/artesanias/*" element={<G1 />} />
            <Route path="/gastronomia/*" element={<G2 />} />
            <Route path="/munecas-juguetes/*" element={<G3 />} />
            <Route path="/textiles/*" element={<G4 />} />
            <Route path="/experiencias/*" element={<G5 />} />
            <Route path="/productos-naturales/*" element={<G6 />} />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
          )}
        </Suspense>
      </main>
      <Footer />
      <CartDrawerWhatsApp />
      <LoginModalAmazon />
      <FloatingSupportWidget />
    </div>
  )
}
