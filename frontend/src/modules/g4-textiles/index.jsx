import { Link, Route, Routes } from 'react-router'
import { useAuth } from '../../core/auth/AuthContext'
import ModuloCatalogo from '../../core/components/ModuloCatalogo'
import { useApi } from '../../core/components/useApi'
import { moduloPorSlug } from '../../core/config/modulos'
import AdminGuard from './components/AdminGuard'
import AdminProductoForm from './pages/AdminProductoForm'
import AdminProductos from './pages/AdminProductos'
import ProductoDetalle from './pages/ProductoDetalle'

/**
 * Módulo G4 (Textiles y Cuero). Carpeta PROPIEDAD del Grupo 4.
 * - /textiles                      → catálogo público (componente del Core, sin tocarlo)
 * - /textiles/producto/:id         → detalle con selector de talla/color
 * - /textiles/admin/productos      → panel admin_g4: lista de prendas
 * - /textiles/admin/productos/:id  → alta / edición + variantes + imágenes + materiales
 */
const modulo = moduloPorSlug('textiles')

function CatalogoInicio() {
  const { datos } = useApi(`/${modulo.api}/catalogo`)
  const { user } = useAuth()
  const items = datos?.data || []
  const esAdminG4 = user?.rol === 'superadmin' || (user?.rol === 'admin_modulo' && user.bloques?.some((b) => b.codigo === 'G4'))

  return (
    <ModuloCatalogo modulo={modulo}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-3xl text-stone-700">
          Chullos, mantas, chalinas y piezas de cuero tejidas y confeccionadas a mano por
          emprendedoras y emprendedores del bloque Textiles y Cuero. Cada compra se coordina
          directo por WhatsApp con quien la elabora.
        </p>
        {esAdminG4 && (
          <Link to="/textiles/admin/productos" className="shrink-0 rounded-xl bg-terracota-700 px-4 py-2 text-sm font-bold text-white hover:bg-terracota-800">
            Panel de administración
          </Link>
        )}
      </div>

      {items.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2 text-sm">
          <span className="font-semibold text-stone-500">¿Buscas una talla o color en particular?</span>
          {items.slice(0, 8).map((it) => (
            <Link
              key={it.id_item}
              to={`/textiles/producto/${it.id_item}`}
              className="rounded-full border border-terracota-300 px-3 py-1 font-semibold text-terracota-700 hover:bg-terracota-50"
            >
              {it.nombre}
            </Link>
          ))}
        </div>
      )}
    </ModuloCatalogo>
  )
}

export default function Modulo() {
  return (
    <Routes>
      <Route index element={<CatalogoInicio />} />
      <Route path="producto/:id" element={<ProductoDetalle />} />
      <Route
        path="admin/productos"
        element={(
          <AdminGuard>
            <div className="mx-auto max-w-6xl px-4 py-8"><AdminProductos /></div>
          </AdminGuard>
        )}
      />
      <Route
        path="admin/productos/:id"
        element={(
          <AdminGuard>
            <div className="mx-auto max-w-6xl px-4 py-8"><AdminProductoForm /></div>
          </AdminGuard>
        )}
      />
    </Routes>
  )
}
