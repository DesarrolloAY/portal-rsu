import { Link } from 'react-router'
import CatalogoGrid from './CatalogoGrid'
import { useApi } from './useApi'

/**
 * Página base de un módulo: cabecera con la identidad del bloque + su catálogo público.
 * Cada grupo la usa en src/modules/<su-modulo>/ y la reemplaza o amplía a su gusto.
 */
export default function ModuloCatalogo({ modulo, children }) {
  const { datos, cargando, error } = useApi(`/${modulo.api}/catalogo`)

  return (
    <div>
      <section className="text-white" style={{ background: `linear-gradient(120deg, ${modulo.color}, #3d160d)` }}>
        <div className="mx-auto max-w-7xl px-4 py-12">
          <nav aria-label="Ruta" className="mb-3 text-sm text-white/80">
            <Link to="/" className="underline-offset-4 hover:underline">Inicio</Link> / {modulo.nombre}
          </nav>
          <p className="text-5xl" aria-hidden>{modulo.emoji}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">{modulo.comercial}</h1>
          <p className="mt-2 max-w-2xl text-lg text-white/90">{modulo.lema}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10">
        {children}
        <h2 className="mb-5 font-display text-2xl font-extrabold">Catálogo</h2>
        <CatalogoGrid items={datos?.data || []} cargando={cargando} error={error} />
      </div>
    </div>
  )
}
