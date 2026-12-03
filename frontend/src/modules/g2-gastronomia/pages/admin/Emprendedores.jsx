import { Link } from 'react-router'
import { Aviso, Cargando, Estado, useCarga } from '../../components/ui'
import { g2Admin } from '../../services/api'

/** Indicador de un paso: círculo con check dibujado (listo), o punto ámbar/rojo (pendiente). */
function Paso({ ok, aviso = false, texto }) {
  const color = ok ? 'bg-green-100 text-green-900' : aviso ? 'bg-amber-100 text-amber-900' : 'bg-red-100 text-red-900'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-bold ${color}`}>
      {ok ? (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <span className="h-2 w-2 rounded-full bg-current" aria-hidden />
      )}
      {texto}
    </span>
  )
}

/** /gastronomia/admin/emprendedores — las 10 fichas G2-E01..E10 y lo que les falta para publicarse. */
export default function Emprendedores() {
  const { datos, cargando, error } = useCarga(() => g2Admin.emprendedores(), [])

  if (cargando) return <Cargando />
  if (error) return <Aviso>{error}</Aviso>

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-extrabold">Cocineras y cocineros</h2>
      <p className="text-stone-600">
        Para publicar un perfil: 1) completa la ficha, 2) registra el consentimiento firmado (Ley N.° 29733) que autoriza el nombre, 3) presiona “Publicar”.
      </p>
      <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-stone-200">
        <table className="w-full min-w-[720px] text-left">
          <thead className="bg-stone-50 text-sm text-stone-600">
            <tr><th className="p-3">Código</th><th>Emprendimiento</th><th>Ficha</th><th>Consentimiento</th><th>Platos</th><th>Estado</th><th /></tr>
          </thead>
          <tbody>
            {datos.map((e) => (
              <tr key={e.id_emprendedor} className="border-t border-stone-100">
                <td className="p-3 font-bold">{e.codigo}</td>
                <td>
                  <span className="block font-bold">{e.nombre_emprendimiento}</span>
                  <span className="text-sm text-stone-500">{e.nombre_publico}</span>
                </td>
                <td><Paso ok={e.ficha_completa} texto={e.ficha_completa ? 'Completa' : 'Por confirmar'} /></td>
                <td>
                  <Paso
                    ok={e.autoriza_nombre}
                    aviso={!e.autoriza_nombre && e.consentimiento_vigente}
                    texto={e.autoriza_nombre ? 'Vigente' : e.consentimiento_vigente ? 'Sin autorizar nombre' : 'Falta'}
                  />
                </td>
                <td>{e.platos_publicados} / {e.total_platos}</td>
                <td><Estado valor={e.estado} /></td>
                <td className="p-3 text-right">
                  <Link to={`/gastronomia/admin/emprendedores/${e.id_emprendedor}`} className="rounded-lg bg-stone-100 px-3 py-1.5 font-bold">Abrir ficha</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
