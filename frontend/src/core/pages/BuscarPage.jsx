import { useSearchParams } from 'react-router'
import CatalogoGrid from '../components/CatalogoGrid'
import { useApi } from '../components/useApi'

/** Resultados del buscador global (los 6 módulos a la vez). */
export default function BuscarPage() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const { datos, cargando, error } = useApi(q ? `/core/catalogo?por_pagina=24&q=${encodeURIComponent(q)}` : null)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 font-display text-3xl font-extrabold">Resultados para “{q}”</h1>
      <CatalogoGrid items={datos?.data || []} cargando={cargando} error={error} vacio="No encontramos productos con esa palabra. Prueba con otra." />
    </div>
  )
}
