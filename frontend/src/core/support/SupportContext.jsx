import { createContext, useContext, useMemo, useState } from 'react'

/**
 * Permite que una página de módulo indique a qué vendedor debe escribir el widget flotante:
 *   const { setContacto } = useSupport()
 *   useEffect(() => { setContacto({ nombre, telefono }); return () => setContacto(null) }, [...])
 * Sin contacto, el widget ofrece el WhatsApp de soporte RSU.
 */
const SupportContext = createContext(null)

export function SupportProvider({ children }) {
  const [contacto, setContacto] = useState(null)
  const valor = useMemo(() => ({ contacto, setContacto }), [contacto])
  return <SupportContext.Provider value={valor}>{children}</SupportContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSupport = () => useContext(SupportContext)
