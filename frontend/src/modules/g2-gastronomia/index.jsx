import ModuloCatalogo from '../../core/components/ModuloCatalogo'
import { moduloPorSlug } from '../../core/config/modulos'

/**
 * Página principal del módulo (g2-gastronomia).
 * Esta carpeta es PROPIEDAD de su grupo: aquí van sus páginas, componentes y estilos propios.
 * Usa los componentes de src/core (ProductoCard, useCart, useAuth.requireAuth) sin modificarlos.
 */
const modulo = moduloPorSlug('gastronomia')

export default function Modulo() {
  return (
    <ModuloCatalogo modulo={modulo}>
      {/* Contenido propio del grupo: historia, emprendedores destacados, filtros... */}
    </ModuloCatalogo>
  )
}
