import { Navigate, Route, Routes } from 'react-router'
import AgenteConsultas from './components/AgenteConsultas'
import { BarraTamano, useTamanoLetra } from './components/TamanoLetra'
import Inicio from './pages/Inicio'
import Producto from './pages/Producto'
import PanelProductos from './pages/panel/PanelProductos'
import ProductoForm from './pages/panel/ProductoForm'

/**
 * Módulo G6 · Productos Naturales ("Raíces Naturales"). Carpeta exclusiva del Grupo 6.
 * Se monta en /productos-naturales/* (App.jsx del núcleo). El acceso es el login único del portal:
 * el módulo NO tiene login propio; el panel exige la cuenta admin_g6 (o superadmin).
 */
export default function Modulo() {
  const letra = useTamanoLetra()
  return (
    <>
      {/* `zoom` agranda solo las páginas del módulo; el asistente queda fuera para no deformarse */}
      <div style={{ zoom: letra.zoom }}>
        <BarraTamano t={letra} />
        <Routes>
        <Route index element={<Inicio />} />
        <Route path="producto/:id" element={<Producto />} />
        <Route path="panel" element={<PanelProductos />} />
        <Route path="panel/nuevo" element={<ProductoForm />} />
        <Route path="panel/:id" element={<ProductoForm />} />
        <Route path="*" element={<Navigate to="/productos-naturales" replace />} />
        </Routes>
      </div>
      <AgenteConsultas />
    </>
  )
}
