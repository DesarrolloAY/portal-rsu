import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { formatoSoles } from '../config/modulos'

const ETIQUETA_ESTADO = {
  enviado_whatsapp: 'Enviado por WhatsApp',
  confirmado: 'Confirmado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export default function MisPedidos() {
  const { user, cargando: cargandoSesion, abrirLogin } = useAuth()
  const [pedidos, setPedidos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    api('/core/pedidos/mios').then((d) => setPedidos(d.data)).catch((e) => setError(e.message))
  }, [user])

  if (cargandoSesion) return null

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Mis pedidos</h1>
        <p className="mt-3 text-lg text-stone-600">Identifícate para ver tus pedidos.</p>
        <button type="button" onClick={() => abrirLogin()} className="mt-6 rounded-xl bg-maiz-400 px-6 py-3 font-extrabold text-terracota-900">
          Ingresar
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 font-display text-3xl font-extrabold">Mis pedidos</h1>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
      {pedidos?.length === 0 && <p className="text-lg text-stone-600">Aún no has enviado pedidos.</p>}
      <ul className="space-y-3">
        {pedidos?.map((p) => (
          <li key={p.id_pedido} className="flex items-center justify-between rounded-2xl bg-white p-4 ring-1 ring-stone-200">
            <div>
              <p className="font-bold">{p.codigo}</p>
              <p className="text-stone-600">{p.emprendedor?.nombre_emprendimiento} · {new Date(p.created_at).toLocaleDateString('es-PE')}</p>
            </div>
            <div className="text-right">
              <p className="font-extrabold">{formatoSoles(p.total)}</p>
              <p className="text-sm text-stone-600">{ETIQUETA_ESTADO[p.estado] || p.estado}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
