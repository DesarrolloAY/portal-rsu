import { Route, Routes } from 'react-router'
import Emprendedor from './pages/Emprendedor'
import Panel from './pages/Panel'
import Portada from './pages/Portada'
import './g5.css'

/**
 * Módulo G5 · Turismo y Recreación ("Experiencias Vivas Cusco"), montado en /experiencias/*.
 * Esta carpeta es PROPIEDAD del Grupo 5. No tiene login propio: usa la sesión del portal (useAuth).
 *   /experiencias            portada con los emprendedores y su oferta
 *   /experiencias/:slug      página del emprendedor: reserva o pedido y dudas
 *   /experiencias/panel      panel del emprendedor (rol emprendedor)
 *   /experiencias/admin      panel del bloque 5 (superadmin o admin_g5)
 */
export default function Modulo() {
  return (
    <div className="g5">
      <Routes>
        <Route index element={<Portada />} />
        <Route path="panel" element={<Panel modo="panel" />} />
        <Route path="admin" element={<Panel modo="admin" />} />
        <Route path=":slug" element={<Emprendedor />} />
      </Routes>
    </div>
  )
}
