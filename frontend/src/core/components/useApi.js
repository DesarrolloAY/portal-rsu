import { useEffect, useState } from 'react'
import { api } from '../api/client'

/** Hook de lectura simple: const { datos, cargando, error } = useApi('/core/bloques') */
export function useApi(ruta) {
  const [estado, setEstado] = useState({ datos: null, cargando: Boolean(ruta), error: '' })

  useEffect(() => {
    if (!ruta) return
    const control = new AbortController()
    setEstado((e) => ({ ...e, cargando: true, error: '' }))
    api(ruta, { signal: control.signal })
      .then((datos) => setEstado({ datos, cargando: false, error: '' }))
      .catch((err) => err.name !== 'AbortError' && setEstado({ datos: null, cargando: false, error: err.message }))
    return () => control.abort()
  }, [ruta])

  return estado
}
