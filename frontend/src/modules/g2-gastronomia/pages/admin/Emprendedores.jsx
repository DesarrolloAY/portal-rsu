import { Link } from 'react-router'
import { Aviso, Cargando, Estado, useCarga } from '../../components/ui'
import { g2Admin } from '../../services/api'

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
                <td>{e.ficha_completa ? '✅ Completa' : '⚠️ Por confirmar'}</td>
                <td>{e.autoriza_nombre ? '✅ Vigente' : e.consentimiento_vigente ? '⚠️ Sin autorizar nombre' : '❌ Falta'}</td>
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
