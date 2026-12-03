import { Route, Routes, useLocation } from 'react-router'
import NoEncontrado from '../../core/pages/NoEncontrado'
import CaminoLlama from './components/CaminoLlama'
import Catalogo from './pages/Catalogo'
import Cocinera from './pages/Cocinera'
import Plato from './pages/Plato'
import AdminLayout from './pages/admin/AdminLayout'
import EmprendedorFicha from './pages/admin/EmprendedorFicha'
import Emprendedores from './pages/admin/Emprendedores'
import Menus from './pages/admin/Menus'
import Pedidos from './pages/admin/Pedidos'
import PlatoForm from './pages/admin/PlatoForm'
import Platos from './pages/admin/Platos'
import Resumen from './pages/admin/Resumen'
import './g2.css'

/**
 * Módulo G2 · Gastronomía y Alimentos — "Sabores y Tradiciones del Cusco".
 * App.jsx (núcleo) lo monta en /gastronomia/*; estas rutas son relativas a esa base.
 */
export default function Modulo() {
  const { pathname } = useLocation()
  const esPanel = pathname.startsWith('/gastronomia/admin')

  return (
    <div className="g2">
      <Routes>
        <Route index element={<Catalogo />} />
        <Route path="plato/:id" element={<Plato />} />
        <Route path="cocinera/:slug" element={<Cocinera />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Resumen />} />
          <Route path="platos" element={<Platos />} />
          <Route path="platos/nuevo" element={<PlatoForm />} />
          <Route path="platos/:id" element={<PlatoForm />} />
          <Route path="menus" element={<Menus />} />
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="emprendedores" element={<Emprendedores />} />
          <Route path="emprendedores/:id" element={<EmprendedorFicha />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Routes>
      {/* Muro inca con la llama: pegado abajo en las páginas públicas (último hijo para el sticky). */}
      {!esPanel && <CaminoLlama />}
    </div>
  )
}
