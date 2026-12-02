import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Carrito local (localStorage). No se guarda en el servidor hasta que el cliente envía
 * el pedido por WhatsApp. Cada ítem:
 * { tipo, id, nombre, precio, cantidad, imagen, id_emprendedor, emprendimiento, extras: {id_variante?, ...} }
 */
const CART_KEY = 'rsu_carrito_v1'
const CartContext = createContext(null)

const claveItem = (i) => `${i.tipo}:${i.id}:${JSON.stringify(i.extras || {})}`

function leer() {
  try {
    const datos = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(leer)
  const [abierto, setAbierto] = useState(false)

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(items)), [items])

  // Sincroniza el carrito entre pestañas abiertas del portal.
  useEffect(() => {
    const alCambiar = (e) => e.key === CART_KEY && setItems(leer())
    window.addEventListener('storage', alCambiar)
    return () => window.removeEventListener('storage', alCambiar)
  }, [])

  const agregar = useCallback((item, cantidad = 1) => {
    setItems((actual) => {
      const k = claveItem(item)
      const existe = actual.find((i) => claveItem(i) === k)
      if (existe) return actual.map((i) => (claveItem(i) === k ? { ...i, cantidad: Math.min(99, i.cantidad + cantidad) } : i))
      return [...actual, { ...item, extras: item.extras || {}, cantidad }]
    })
    setAbierto(true)
  }, [])

  const cambiarCantidad = useCallback((item, cantidad) => {
    const k = claveItem(item)
    setItems((actual) =>
      cantidad <= 0 ? actual.filter((i) => claveItem(i) !== k) : actual.map((i) => (claveItem(i) === k ? { ...i, cantidad: Math.min(99, cantidad) } : i)),
    )
  }, [])

  const quitarEmprendedor = useCallback(
    (idEmprendedor) => setItems((actual) => actual.filter((i) => i.id_emprendedor !== idEmprendedor)),
    [],
  )

  const vaciar = useCallback(() => setItems([]), [])

  /** Grupos por emprendedor: cada uno se convierte en un pedido y un chat de WhatsApp. */
  const grupos = useMemo(() => {
    const mapa = new Map()
    for (const item of items) {
      if (!mapa.has(item.id_emprendedor)) {
        mapa.set(item.id_emprendedor, { id_emprendedor: item.id_emprendedor, emprendimiento: item.emprendimiento, items: [], total: 0 })
      }
      const g = mapa.get(item.id_emprendedor)
      g.items.push(item)
      g.total += item.precio * item.cantidad
    }
    return [...mapa.values()]
  }, [items])

  const contador = items.reduce((suma, i) => suma + i.cantidad, 0)

  const valor = useMemo(
    () => ({ items, grupos, contador, agregar, cambiarCantidad, quitarEmprendedor, vaciar, abierto, setAbierto, claveItem }),
    [items, grupos, contador, agregar, cambiarCantidad, quitarEmprendedor, vaciar, abierto],
  )

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}
