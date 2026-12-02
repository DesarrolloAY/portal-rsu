import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useCart } from '../cart/CartContext'
import { formatoSoles } from '../config/modulos'

/**
 * Carrito lateral agrupado por emprendedor. Cada grupo se envía por separado:
 * 1) exige login (estilo Amazon)  2) registra el pedido en el backend
 * 3) abre el WhatsApp del emprendedor con el resumen. El pago se acuerda en el chat.
 */
export default function CartDrawerWhatsApp() {
  const { grupos, contador, cambiarCantidad, quitarEmprendedor, abierto, setAbierto, claveItem } = useCart()
  const { requireAuth } = useAuth()
  const [notas, setNotas] = useState({})
  const [enviando, setEnviando] = useState(null)
  const [errores, setErrores] = useState({})
  const [enviados, setEnviados] = useState([])

  useEffect(() => {
    const alPresionar = (e) => e.key === 'Escape' && setAbierto(false)
    if (abierto) document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  }, [abierto, setAbierto])

  const enviarGrupo = async (grupo) => {
    setEnviando(grupo.id_emprendedor)
    setErrores((e) => ({ ...e, [grupo.id_emprendedor]: '' }))
    try {
      const { pedidos } = await api('/core/pedidos/whatsapp', {
        method: 'POST',
        body: {
          items: grupo.items.map((i) => ({ tipo: i.tipo, id: i.id, cantidad: i.cantidad, ...i.extras })),
          notas: notas[grupo.id_emprendedor] || null,
        },
      })
      const pedido = pedidos[0]
      setEnviados((lista) => [pedido, ...lista])
      quitarEmprendedor(grupo.id_emprendedor)
      // Puede bloquearse como ventana emergente: por eso también mostramos el botón "Abrir WhatsApp".
      window.open(pedido.whatsapp_url, '_blank', 'noopener')
    } catch (err) {
      setErrores((e) => ({ ...e, [grupo.id_emprendedor]: err.message }))
    } finally {
      setEnviando(null)
    }
  }

  const confirmar = (grupo) =>
    requireAuth(() => enviarGrupo(grupo), 'Para enviar tu pedido por WhatsApp, identifícate o crea tu cuenta.')

  return (
    <div className={`fixed inset-0 z-50 ${abierto ? '' : 'pointer-events-none'}`} aria-hidden={!abierto}>
      <div
        onClick={() => setAbierto(false)}
        className={`absolute inset-0 bg-black/40 transition-opacity ${abierto ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-carrito"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-crema shadow-2xl transition-transform duration-300 ${abierto ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <header className="flex items-center justify-between bg-terracota-900 px-5 py-4 text-white">
          <h2 id="titulo-carrito" className="font-display text-xl font-extrabold">Tu carrito ({contador})</h2>
          <button type="button" onClick={() => setAbierto(false)} className="rounded-full px-3 py-1 text-2xl hover:bg-white/10" aria-label="Cerrar carrito">×</button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {enviados.map((p) => (
            <div key={p.codigo} className="rounded-2xl border border-green-200 bg-green-50 p-4">
              <p className="font-bold text-green-900">Pedido {p.codigo} registrado</p>
              <p className="text-sm text-green-900">Para {p.emprendimiento} · {formatoSoles(p.total)}</p>
              <a
                href={p.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-whatsapp px-4 py-2 font-bold text-white"
              >
                Abrir WhatsApp
              </a>
            </div>
          ))}

          {grupos.length === 0 && enviados.length === 0 && (
            <div className="py-16 text-center text-stone-600">
              <p className="text-5xl" aria-hidden>🧺</p>
              <p className="mt-3 text-lg font-semibold">Tu carrito está vacío</p>
              <p>Explora los módulos y agrega lo que te guste.</p>
            </div>
          )}

          {grupos.map((g) => (
            <section key={g.id_emprendedor} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
              <h3 className="mb-3 font-bold text-terracota-700">Pedido para {g.emprendimiento}</h3>
              <ul className="divide-y divide-stone-100">
                {g.items.map((i) => (
                  <li key={claveItem(i)} className="flex gap-3 py-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-terracota-50">
                      {i.imagen && <img src={i.imagen} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-snug">{i.nombre}</p>
                      {i.detalle && <p className="text-sm text-stone-500">{i.detalle}</p>}
                      <p className="text-sm text-stone-600">{formatoSoles(i.precio)} c/u</p>
                      <div className="mt-1 flex items-center gap-2">
                        <button type="button" onClick={() => cambiarCantidad(i, i.cantidad - 1)} className="h-9 w-9 rounded-lg bg-stone-100 text-lg font-bold" aria-label={`Quitar uno de ${i.nombre}`}>−</button>
                        <span className="w-6 text-center font-bold">{i.cantidad}</span>
                        <button type="button" onClick={() => cambiarCantidad(i, i.cantidad + 1)} className="h-9 w-9 rounded-lg bg-stone-100 text-lg font-bold" aria-label={`Agregar uno de ${i.nombre}`}>+</button>
                      </div>
                    </div>
                    <p className="font-bold">{formatoSoles(i.precio * i.cantidad)}</p>
                  </li>
                ))}
              </ul>

              <label className="mt-2 block text-sm font-semibold">
                Notas para el emprendedor (opcional)
                <textarea
                  rows={2}
                  maxLength={500}
                  value={notas[g.id_emprendedor] || ''}
                  onChange={(e) => setNotas((n) => ({ ...n, [g.id_emprendedor]: e.target.value }))}
                  placeholder="Ej.: recojo el sábado por la mañana"
                  className="mt-1 w-full rounded-xl border border-stone-300 p-2 font-normal"
                />
              </label>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-stone-600">Total referencial</span>
                <span className="text-xl font-extrabold">{formatoSoles(g.total)}</span>
              </div>

              {errores[g.id_emprendedor] && (
                <p role="alert" className="mt-2 rounded-lg bg-red-50 p-2 text-sm font-semibold text-red-800">{errores[g.id_emprendedor]}</p>
              )}

              <button
                type="button"
                disabled={enviando !== null}
                onClick={() => confirmar(g)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp py-3 text-lg font-extrabold text-white hover:brightness-110 disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.5 11.5 0 0 1-4.6-4.1c-.4-.6-1-1.7-1-3.2s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.4 2.6 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3 0 .2 0 .8-.2 1.3Z" />
                </svg>
                {enviando === g.id_emprendedor ? 'Registrando pedido...' : 'Enviar pedido por WhatsApp'}
              </button>
            </section>
          ))}
        </div>

        <footer className="border-t border-stone-200 bg-white px-5 py-3 text-sm text-stone-600">
          El portal no cobra ni guarda datos de pago. El pago y el comprobante se acuerdan con el emprendedor por WhatsApp.
        </footer>
      </aside>
    </div>
  )
}
