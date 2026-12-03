import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import { Cargando, ErrorCarga, useAviso } from '../components/comunes'
import PanelCatalogo from '../components/PanelCatalogo'
import PanelDudas from '../components/PanelDudas'
import PanelInicio from '../components/PanelInicio'
import PanelSolicitudes from '../components/PanelSolicitudes'
import { g5 } from '../lib'

const esAdminG5 = (u) => u?.rol === 'superadmin' || (u?.rol === 'admin_modulo' && u.bloques?.some((b) => b.codigo === 'G5'))

/** Sin login propio: si no hay sesión abre el ingreso del portal; si el rol no corresponde, lo dice. */
function Guardia({ modo, children }) {
  const { user, cargando, abrirLogin } = useAuth()
  if (cargando) return <Cargando texto="Cargando sesión..." />
  const puede = modo === 'admin' ? esAdminG5(user) : user?.rol === 'emprendedor'
  if (puede) return children
  return (
    <div className="mx-auto max-w-md p-10 text-center">
      <p className="mb-2 text-xl font-bold">
        {modo === 'admin' ? 'Este panel es para el equipo del bloque 5.' : 'Este panel es para los emprendedores de Experiencias Vivas.'}
      </p>
      <p className="g5-tinta-2 mb-5">
        {!user
          ? modo === 'admin' ? 'Ingresa con la cuenta admin_g5.' : 'Ingresa con la cuenta que te dio la administración.'
          : 'Tu cuenta no tiene acceso a este panel.'}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {!user && <button type="button" className="g5-boton" onClick={() => abrirLogin('Ingresa para abrir tu panel.')}>Ingresar</button>}
        <Link to="/experiencias" className="g5-boton-sec">Volver</Link>
      </div>
    </div>
  )
}

function Contenido({ modo }) {
  const base = `/${modo}`
  const esAdmin = modo === 'admin'
  const [datos, setDatos] = useState(null)
  const [resumen, setResumen] = useState(null)
  const [error, setError] = useState(null)
  const [seccion, setSeccion] = useState({ id: 'inicio', filtro: 'pendiente' })
  const [emprendedor, setEmprendedor] = useState('')
  const [aviso, avisar] = useAviso()
  const ultimos = useRef(null)

  const cargar = useCallback(async () => {
    try {
      const consulta = emprendedor ? `?emprendedor=${emprendedor}` : ''
      const [d, r] = await Promise.all([g5(`${base}${consulta}`), esAdmin ? g5('/admin/resumen') : null])
      setDatos(d)
      if (r) setResumen(r)
      setError(null)
    } catch (e) {
      setError(e)
    }
  }, [base, esAdmin, emprendedor])

  useEffect(() => { cargar() }, [cargar])

  // Sondeo liviano: si llegó una solicitud, duda o borrador nuevo, recarga y avisa.
  useEffect(() => {
    let vivo = true
    const revisar = async () => {
      if (document.hidden) return
      try {
        const n = await g5(`${base}/novedades`)
        const firma = [n.ultima_solicitud_id, n.ultima_consulta_id, n.ultimo_borrador_id]
        const antes = ultimos.current
        ultimos.current = firma
        if (!vivo || !antes || firma.every((v, i) => v === antes[i])) return
        if (firma[0] > antes[0]) avisar(`Nueva solicitud de ${n.ultima_solicitud?.cliente_nombre ?? 'un visitante'}`)
        else if (firma[1] > antes[1]) avisar(`Nueva duda de ${n.ultima_consulta?.remitente_nombre ?? 'un visitante'}`)
        else if (firma[2] > antes[2] && esAdmin) avisar('Hay un producto nuevo por revisar')
        cargar()
      } catch { /* sin conexión: se reintenta en la próxima vuelta */ }
    }
    revisar()
    const t = setInterval(revisar, 15000)
    return () => { vivo = false; clearInterval(t) }
  }, [base, esAdmin, cargar, avisar])

  if (error && !datos) return <ErrorCarga error={error} reintentar={cargar} />
  if (!datos) return <Cargando />

  const pendientes = datos.solicitudes.filter((s) => s.estado_solicitud === 'pendiente').length
  const dudas = datos.consultas.filter((c) => c.estado_atencion === 'no_leido').length
  const borradores = datos.catalogo.filter((i) => i.estado_publicacion === 'borrador').length
  const secciones = [
    { id: 'inicio', texto: esAdmin ? 'Resumen' : 'Inicio' },
    { id: 'solicitudes', texto: 'Solicitudes', cantidad: pendientes },
    { id: 'catalogo', texto: esAdmin ? 'Catálogo y sello RSU' : 'Mi catálogo', cantidad: esAdmin ? borradores : undefined },
    { id: 'dudas', texto: 'Dudas', cantidad: dudas },
  ]
  const irA = (id, filtro) => setSeccion((s) => ({ id, filtro: filtro ?? s.filtro }))
  const props = { datos, setDatos, base, esAdmin, avisar, recargar: cargar }
  const propio = datos.emprendedores[0]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="g5-acento font-bold">{esAdmin ? 'Administración · Bloque 5' : 'Panel del emprendedor'}</p>
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] leading-tight">
            {esAdmin ? 'Experiencias Vivas Cusco' : propio?.nombre_emprendimiento}
          </h1>
        </div>
        {esAdmin && (
          <label className="flex items-center gap-2">
            <span className="font-semibold">Emprendedor</span>
            <select className="g5-campo !w-auto" value={emprendedor} onChange={(e) => setEmprendedor(e.target.value)}>
              <option value="">Todos</option>
              {datos.emprendedores.map((e) => (
                <option key={e.id_emprendedor} value={e.id_emprendedor}>{e.codigo} · {e.nombre_emprendimiento}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <nav aria-label="Secciones del panel" className="mt-6 mb-8 flex flex-wrap gap-2 border-b border-[var(--g5-linea)] pb-4">
        {secciones.map((s) => (
          <button key={s.id} type="button" className="g5-pildora" aria-current={seccion.id === s.id ? 'page' : undefined} onClick={() => irA(s.id)}>
            {s.texto}
            {s.cantidad > 0 && <span className="ml-2 rounded-full bg-[var(--color-maiz-400)] px-2 text-sm text-[var(--color-tinta)] tabular-nums">{s.cantidad}</span>}
          </button>
        ))}
      </nav>

      {seccion.id === 'inicio' && <PanelInicio {...props} resumen={resumen} irA={irA} />}
      {seccion.id === 'solicitudes' && (
        <PanelSolicitudes {...props} filtro={seccion.filtro} alCambiarFiltro={(f) => irA('solicitudes', f)} />
      )}
      {seccion.id === 'catalogo' && <PanelCatalogo {...props} />}
      {seccion.id === 'dudas' && <PanelDudas {...props} />}
      {aviso}
    </div>
  )
}

export default function Panel({ modo }) {
  return (
    <Guardia modo={modo}>
      <Contenido key={modo} modo={modo} />
    </Guardia>
  )
}
