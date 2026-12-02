import { Link, Route, Routes } from 'react-router'
import { useAuth } from '../../core/auth/AuthContext'
import ModuloCatalogo from '../../core/components/ModuloCatalogo'
import { useApi } from '../../core/components/useApi'
import { moduloPorSlug } from '../../core/config/modulos'
import AdminGuard from './components/AdminGuard'
import './g4-textiles.css'
import AdminProductoForm from './pages/AdminProductoForm'
import AdminProductos from './pages/AdminProductos'
import ProductoDetalle from './pages/ProductoDetalle'

/**
 * Módulo G4 (Textiles y Cuero). Carpeta PROPIEDAD del Grupo 4.
 * - /textiles                      → catálogo público (ModuloCatalogo del Core, reskinado por CSS)
 * - /textiles/producto/:id         → detalle con selector de talla/color
 * - /textiles/admin/productos      → panel admin_g4: lista de prendas
 * - /textiles/admin/productos/:id  → alta / edición + variantes + imágenes + materiales
 *
 * .g4t-modulo envuelve <ModuloCatalogo> (Core) para recolorear su hero y su fondo desde
 * nuestro propio g4-textiles.css, sin editar un solo archivo de src/core. El navbar y el
 * footer globales no se tocan: son del núcleo y de otros grupos.
 */
const modulo = moduloPorSlug('textiles')

const LINEAS = [
  { nombre: 'Tejido', imagen: '/g4/productos/manta.svg', texto: 'Chullos, mantas, chalinas en lana de alpaca y oveja.' },
  { nombre: 'Confección', imagen: '/g4/productos/ropa.svg', texto: 'Ropa y accesorios textiles cosidos a mano.' },
  { nombre: 'Cuero', imagen: '/g4/productos/cartera.svg', texto: 'Carteras, cinturones y pequeña marroquinería.' },
]

function CatalogoInicio() {
  const { datos } = useApi(`/${modulo.api}/catalogo`)
  const { user } = useAuth()
  const items = datos?.data || []
  const esAdminG4 = user?.rol === 'superadmin' || (user?.rol === 'admin_modulo' && user.bloques?.some((b) => b.codigo === 'G4'))

  return (
    <div className="g4t g4t-modulo">
      <ModuloCatalogo modulo={modulo}>
        <div className="g4t-categorias">
          {LINEAS.map((l) => (
            <span key={l.nombre} className="g4t-categoria">
              <img src={l.imagen} alt="" aria-hidden /> {l.nombre}
            </span>
          ))}
        </div>

        <div className="g4t-tiles mb-8">
          {LINEAS.map((l) => (
            <div key={l.nombre} className="g4t-tile">
              <img src={l.imagen} alt={l.nombre} />
              <div className="g4t-tile-cuerpo">
                <h3>{l.nombre}</h3>
                <p>{l.texto}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <p className="max-w-3xl" style={{ color: 'var(--g4-700)' }}>
            Chullos, mantas, chalinas y piezas de cuero tejidas y confeccionadas a mano por
            emprendedoras y emprendedores del bloque Textiles y Cuero. Cada compra se coordina
            directo por WhatsApp con quien la elabora.
          </p>
          {esAdminG4 && (
            <Link to="/textiles/admin/productos" className="g4t-boton shrink-0">
              Panel de administración
            </Link>
          )}
        </div>

        {items.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="g4t-titulo" style={{ color: 'var(--g4-600)' }}>¿Buscas una talla o color en particular?</span>
            {items.slice(0, 8).map((it) => (
              <Link key={it.id_item} to={`/textiles/producto/${it.id_item}`} className="g4t-chip" style={{ border: '1px solid var(--g4-400)', color: 'var(--g4-700)' }}>
                {it.nombre}
              </Link>
            ))}
          </div>
        )}
      </ModuloCatalogo>
    </div>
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
            <div className="g4t g4t-fondo min-h-[60vh] px-4 py-8"><AdminProductos /></div>
          </AdminGuard>
        )}
      />
      <Route
        path="admin/productos/:id"
        element={(
          <AdminGuard>
            <div className="g4t g4t-fondo min-h-[60vh] px-4 py-8"><AdminProductoForm /></div>
          </AdminGuard>
        )}
      />
    </Routes>
  )
}
