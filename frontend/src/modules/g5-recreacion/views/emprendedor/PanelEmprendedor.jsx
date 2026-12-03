import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { ExternalLink, LogOut } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Boton from '../../components/ui/Boton'
import { Link } from 'react-router'
import { useAuth } from '../../../../core/auth/AuthContext'
import { EMPRENDEDORES, USUARIO_MAMA_BERNA } from '../../data/emprendedores'
import { EASE_SALIDA } from '../../lib/motion'
import { useExperiencias } from '../../store/ExperienciasContext'
import Catalogo from './Catalogo'
import Dudas from './Dudas'
import Inicio from './Inicio'
import Solicitudes from './Solicitudes'

const SECCIONES = [
  { id: 'inicio', texto: 'Inicio' },
  { id: 'solicitudes', texto: 'Solicitudes', contador: 'pendientes', etiqueta: 'por responder' },
  { id: 'catalogo', texto: 'Mi catálogo' },
  { id: 'dudas', texto: 'Dudas', contador: 'dudas', etiqueta: 'sin responder' },
]

/** Sin login propio: el emprendedor entra con la cuenta que le dio la administración del portal. */
function Ingreso({ alVolver, conCuenta }) {
  const { abrirLogin } = useAuth()
  return (
    <main className="grid min-h-[70svh] place-items-center bg-hueso px-4 py-12">
      <div className="w-full max-w-md rounded-[1.75rem] bg-crema p-6 sm:p-10">
        <p className="font-serif text-[1.25rem] leading-none text-acento">Experiencias Vivas Cusco</p>
        <h1 className="mt-3 text-[2.75rem] text-carbon">Mi panel</h1>
        <p className="mt-3 text-tinta-2">
          {conCuenta
            ? 'Tu cuenta no está vinculada a un emprendimiento de Experiencias Vivas. Pide a la administración que la vincule.'
            : 'Ingresa con tu cuenta del portal para ver tus solicitudes, tu catálogo y las dudas de tus visitantes.'}
        </p>
        {!conCuenta && (
          <Boton tamano="lg" className="mt-8 w-full" onClick={() => abrirLogin('Ingresa para abrir tu panel.')}>
            Ingresar al panel
          </Boton>
        )}
        <button
          type="button"
          onClick={alVolver}
          className="mt-6 w-full cursor-pointer text-center text-[0.9375rem] font-semibold text-tinta-2 hover:text-carbon"
        >
          Volver al sitio
        </button>
      </div>
    </main>
  )
}

/** Panel del emprendedor, en #/panel. No se enlaza desde el sitio público. */
export default function PanelEmprendedor({ alSalir }) {
  const { catalogo, solicitudes, consultas, conexion, sesion, cerrarSesion, recargarPanel } = useExperiencias()
  const { user, cargando: cargandoSesion, logout } = useAuth()
  const [revisado, setRevisado] = useState(null)

  // La sesión es la del portal: al ingresar (o cambiar de cuenta) se carga el panel de esa cuenta.
  useEffect(() => {
    if (cargandoSesion || conexion !== 'conectada') return
    if (!user) {
      cerrarSesion()
      setRevisado(null)
      return
    }
    if (revisado === user.id) return
    if (user.rol !== 'emprendedor') {
      setRevisado(user.id)
      return
    }
    let vigente = true
    // "revisado" se marca al terminar la carga: mientras tanto se muestra "cargando".
    recargarPanel().finally(() => vigente && setRevisado(user.id))
    return () => {
      vigente = false
    }
  }, [user, cargandoSesion, conexion, revisado, recargarPanel, cerrarSesion])
  const salir = () => {
    logout()
    cerrarSesion()
  }
  const [perfilDemo, setPerfilDemo] = useState(USUARIO_MAMA_BERNA)
  const [seccion, setSeccion] = useState('inicio')
  const [filtroSolicitudes, setFiltroSolicitudes] = useState('pendiente')

  useEffect(() => {
    document.title = 'Mi panel · Experiencias Vivas Cusco'
    return () => {
      document.title = 'Experiencias Vivas Cusco'
    }
  }, [])

  const irA = useCallback((id, filtro) => {
    setSeccion(id)
    if (filtro) setFiltroSolicitudes(filtro)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const alFallar = useCallback(
    (error) => {
      if (error.estado === 401) {
        cerrarSesion()
        toast.error('Tu sesión terminó. Vuelve a ingresar.')
      } else toast.error('No se pudo completar', { description: error.message })
    },
    [cerrarSesion],
  )

  // Con API, el panel es de quien ingresó. Sin API (modo demostración), se elige el perfil.
  const conApi = conexion === 'conectada'
  if (conexion === 'cargando' || cargandoSesion || (user?.rol === 'emprendedor' && !sesion && revisado !== user.id))
    return <main className="min-h-[70svh] bg-hueso" aria-busy="true" />
  if (conApi && !sesion) return <Ingreso alVolver={alSalir} conCuenta={Boolean(user)} />

  const usuario_id = conApi ? sesion.id : perfilDemo
  // Un emprendedor creado desde la administración aún no tiene perfil público: se usa su nombre de cuenta.
  const emprendedor = EMPRENDEDORES[usuario_id] ?? {
    usuario_id,
    nombre: sesion?.nombre ?? 'Emprendedor',
    nombre_corto: sesion?.nombre ?? 'Emprendedor',
  }
  const misSolicitudes = solicitudes.filter((s) => s.emprendedor_usuario_id === usuario_id)
  const misConsultas = consultas.filter((c) => c.emprendedor_usuario_id === usuario_id)
  const misItems = catalogo.filter((c) => c.usuario_id === usuario_id)
  const contadores = {
    pendientes: misSolicitudes.filter((s) => s.estado_solicitud === 'pendiente').length,
    dudas: misConsultas.filter((c) => c.estado_atencion === 'no_leido').length,
  }

  return (
    <div className="min-h-[70svh] bg-hueso">
      <header className="relative z-30 border-b border-linea bg-hueso/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <p className="flex min-w-0 items-baseline gap-3">
            <span className="font-serif text-[1.375rem] leading-none whitespace-nowrap text-acento">
              Experiencias Vivas
            </span>
            <span className="hidden truncate text-[0.9375rem] font-semibold text-tinta-2 sm:inline">
              Panel de {emprendedor.nombre}
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {emprendedor.slug && (
              <Link
                to={`/experiencias/${emprendedor.slug}`}
                className="hidden h-11 items-center gap-2 rounded-full px-4 text-[0.9375rem] font-semibold text-tinta-2 transition-colors hover:bg-crema hover:text-carbon md:inline-flex"
              >
                <ExternalLink className="size-4" aria-hidden="true" /> Ver mi página
              </Link>
            )}
            {sesion ? (
              <Boton tamano="sm" variante="secundario" onClick={salir}>
                <LogOut className="size-4" strokeWidth={2.25} /> Salir
              </Boton>
            ) : (
              <Boton tamano="sm" variante="secundario" onClick={alSalir}>
                Volver al sitio
              </Boton>
            )}
          </div>
        </div>
        <nav aria-label="Secciones del panel" className="mx-auto max-w-6xl overflow-x-auto px-4 pb-3 sm:px-8">
          <ul className="flex w-max gap-2">
            {SECCIONES.map((s) => {
              const activo = seccion === s.id
              const n = s.contador ? contadores[s.contador] : 0
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => irA(s.id, s.id === 'solicitudes' && n ? 'pendiente' : undefined)}
                    aria-current={activo ? 'page' : undefined}
                    className={`h-10 cursor-pointer rounded-full px-4 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-150 ${
                      activo ? 'bg-carbon text-hueso' : 'text-tinta-2 hover:bg-crema hover:text-carbon'
                    }`}
                  >
                    {s.texto}
                    {n > 0 && (
                      <span
                        className={`ml-2 inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm tabular-nums ${
                          activo ? 'bg-hueso text-carbon' : 'bg-acento text-white'
                        }`}
                      >
                        {n}
                        <span className="sr-only"> {s.etiqueta}</span>
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>

      {!conApi && (
        <div className="mx-auto mt-6 flex max-w-6xl flex-wrap items-center gap-3 px-4 sm:px-8">
          <p className="text-[0.9375rem] text-tinta-2">Modo demostración, sin servidor. Ver el panel de:</p>
          {Object.values(EMPRENDEDORES).map((e) => (
            <button
              key={e.usuario_id}
              type="button"
              aria-pressed={perfilDemo === e.usuario_id}
              onClick={() => setPerfilDemo(e.usuario_id)}
              className={`h-10 cursor-pointer rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors ${
                perfilDemo === e.usuario_id
                  ? 'border-carbon bg-carbon text-hueso'
                  : 'border-linea-fuerte text-tinta-2 hover:text-carbon'
              }`}
            >
              {e.nombre_corto}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={`${usuario_id}-${seccion}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_SALIDA }}
          className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14"
        >
          {seccion === 'inicio' && (
            <Inicio
              emprendedor={emprendedor}
              solicitudes={misSolicitudes}
              consultas={misConsultas}
              items={misItems}
              irA={irA}
            />
          )}
          {seccion === 'solicitudes' && (
            <Solicitudes
              solicitudes={misSolicitudes}
              filtro={filtroSolicitudes}
              alCambiarFiltro={setFiltroSolicitudes}
            />
          )}
          {seccion === 'catalogo' && (
            <Catalogo
              items={misItems}
              puedeEditar={conApi && Boolean(sesion)}
              tipoOperacion={emprendedor.tipo_operacion}
            />
          )}
          {seccion === 'dudas' && <Dudas consultas={misConsultas} />}
        </motion.main>
      </AnimatePresence>
    </div>
  )
}
