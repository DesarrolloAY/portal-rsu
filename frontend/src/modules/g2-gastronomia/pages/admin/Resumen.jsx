import { Link } from 'react-router'
import { formatoSoles } from '../../../../core/config/modulos'
import { Aviso, Cargando, useCarga } from '../../components/ui'
import { g2Admin } from '../../services/api'

function Tarjeta({ titulo, valor, detalle }) {
  return (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
      <p className="text-sm font-bold uppercase tracking-wide text-stone-500">{titulo}</p>
      <p className="mt-1 font-display text-4xl font-extrabold text-terracota-700">{valor}</p>
      {detalle && <p className="mt-1 text-stone-600">{detalle}</p>}
    </div>
  )
}

/** /gastronomia/admin — indicadores del bloque. */
export default function Resumen() {
  const { datos, cargando, error } = useCarga(() => g2Admin.resumen(), [])

  if (cargando) return <Cargando />
  if (error) return <Aviso>{error}</Aviso>

  const { emprendedores: e, platos: p, pedidos: pe } = datos

  return (
    <div className="space-y-8">
      {e.por_confirmar > 0 && (
        <Aviso>
          {e.por_confirmar} de {e.total} fichas siguen “Por confirmar”.{' '}
          <Link to="/gastronomia/admin/emprendedores" className="underline">Complétalas y registra su consentimiento</Link> para publicarlas.
        </Aviso>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta titulo="Cocineras publicadas" valor={`${e.publicados} / ${e.total}`} detalle={`${e.con_consentimiento} con consentimiento vigente`} />
        <Tarjeta titulo="Platos publicados" valor={p.publicado} detalle={`${p.borrador} borrador · ${p.agotado} agotados · ${p.oculto} ocultos`} />
        <Tarjeta titulo="Pedidos" valor={pe.total} detalle={`${pe.enviados} nuevos · ${pe.confirmados} confirmados · ${pe.entregados} entregados`} />
        <Tarjeta titulo="Ventas concretadas" valor={formatoSoles(pe.monto_concretado)} detalle={`Solicitado: ${formatoSoles(pe.monto_solicitado)}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
          <h2 className="mb-3 text-xl font-extrabold">Platos más pedidos</h2>
          {datos.top_platos.length ? (
            <ol className="space-y-2">
              {datos.top_platos.map((t, i) => (
                <li key={t.id_plato} className="flex justify-between gap-2">
                  <span><span className="font-bold">{i + 1}.</span> {t.nombre}</span>
                  <span className="font-bold">{t.unidades} u. · {formatoSoles(t.monto)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-stone-500">Aún no hay pedidos.</p>
          )}
        </section>
        <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
          <h2 className="mb-3 text-xl font-extrabold">Pedidos por cocinera</h2>
          {datos.por_emprendedor.length ? (
            <table className="w-full text-left">
              <thead>
                <tr className="text-sm text-stone-500"><th className="py-1">Emprendimiento</th><th>Pedidos</th><th>Concretado</th></tr>
              </thead>
              <tbody>
                {datos.por_emprendedor.map((r) => (
                  <tr key={r.id_emprendedor} className="border-t border-stone-100">
                    <td className="py-1.5 font-semibold">{r.nombre_emprendimiento}</td>
                    <td>{r.total_pedidos}</td>
                    <td>{formatoSoles(r.monto_concretado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-stone-500">Aún no hay pedidos.</p>
          )}
        </section>
      </div>
      <p className="text-stone-600">Menús activos: <strong>{datos.menus_activos}</strong></p>
    </div>
  )
}
