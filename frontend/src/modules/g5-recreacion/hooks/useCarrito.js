import { useCallback, useMemo } from 'react'
import { toast } from '../vendor/toast'
import { disponible, topeDe, useExperiencias } from '../store/ExperienciasContext'
import { irA } from '../lib/motion'

/**
 * Carrito de un emprendedor. Las líneas tienen la forma de `turismo_solicitud_detalles`
 * (catalogo_id, cantidad, precio_unitario_historico) más el `item` del catálogo ya resuelto.
 */
export function useCarrito(usuario_id, { ancla, verbo = 'pedido' } = {}) {
  const { catalogo, carritos, cambiarCantidad, quitarItem } = useExperiencias()
  const carrito = carritos[usuario_id]

  const lineas = useMemo(
    () =>
      carrito
        .map((linea) => ({ ...linea, item: catalogo.find((c) => c.id === linea.catalogo_id) }))
        .filter((linea) => linea.item),
    [carrito, catalogo],
  )

  const monto_total_estimado = useMemo(
    () => lineas.reduce((total, l) => total + l.cantidad * l.precio_unitario_historico, 0),
    [lineas],
  )

  const cantidadDe = useCallback(
    (catalogo_id) => carrito.find((l) => l.catalogo_id === catalogo_id)?.cantidad ?? 0,
    [carrito],
  )

  const agregar = useCallback(
    (item) => {
      if (!disponible(item)) {
        toast.error(`${item.titulo} está agotado por ahora`)
        return
      }
      const actual = cantidadDe(item.id)
      if (actual >= topeDe(item)) {
        toast.info(`Solo quedan ${topeDe(item)} de ${item.titulo}`)
        return
      }
      cambiarCantidad(item.id, 1)
      toast.success(`${item.titulo}`, {
        description: `${actual + 1} × ${item.unidad_medida} en tu ${verbo}`,
        action: ancla ? { label: 'Ver', onClick: () => irA(ancla) } : undefined,
      })
    },
    [cantidadDe, cambiarCantidad, ancla, verbo],
  )

  const quitar = useCallback(
    (item) => {
      quitarItem(usuario_id, item.id)
      toast(`Quitaste ${item.titulo}`)
    },
    [quitarItem, usuario_id],
  )

  return {
    lineas,
    monto_total_estimado,
    unidades: lineas.reduce((n, l) => n + l.cantidad, 0),
    cantidadDe,
    agregar,
    quitar,
    cambiarCantidad,
  }
}
