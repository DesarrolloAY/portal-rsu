import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { LogOut } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Boton from '../../components/ui/Boton'
import { useAuth } from '../../../../core/auth/AuthContext'
import { apiAdmin } from '../../lib/api'
import { EASE_SALIDA } from '../../lib/motion'
import { avisarNavegador, contadorEnTitulo } from '../../lib/avisos'
import { useSondeo } from '../../hooks/useSondeo'
import ActivarAvisos from '../../components/shared/ActivarAvisos'
import CatalogoAdmin from './CatalogoAdmin'
import Resumen from './Resumen'
import SolicitudesAdmin from './SolicitudesAdmin'

// `contador` dice qué cifra de las novedades se muestra junto a cada sección.
const SECCIONES = [
  { id: 'resumen', texto: 'Resumen' },
  {
    id: 'catalogo',
    texto: 'Catálogo y sello RSU',
    contador: 'borradores',
    etiqueta: 'por revisar',
  },
  {
    id: 'solicitudes',
    texto: 'Solicitudes',
    contador: 'solicitudes_pendientes',
    etiqueta: 'pendientes',
  },
]

/** Sin login propio: se entra con la cuenta del portal (superadmin o admin_g5). */
function Ingreso({ conCuenta }) {
  const { abrirLogin } = useAuth()
  return (
    <main className="grid min-h-[70svh] place-items-center bg-hueso px-4 py-12">
      <div className="w-full max-w-md rounded-[1.75rem] bg-crema p-6 sm:p-10">
        <p className="font-serif text-[1.25rem] leading-none text-acento">Experiencias Vivas Cusco</p>
        <h1 className="mt-3 text-[2.75rem] text-carbon">Administración</h1>
        <p className="mt-3 text-tinta-2">
          {conCuenta
            ? 'Tu cuenta no administra el bloque 5. Ingresa con la cuenta admin_g5 o de superadmin.'
            : 'Revisa a los emprendedores, verifica el sello RSU y decide qué se publica. Ingresa con tu cuenta del portal.'}
        </p>
        {!conCuenta && (
          <Boton tamano="lg" className="mt-8 w-full" onClick={() => abrirLogin('Ingresa con la cuenta admin_g5.')}>
            Ingresar
          </Boton>
        )}
      </div>
    </main>
  )
}

/** Portal de administración de la plataforma, en #/admin. No se enlaza desde el sitio público. */
export default function Admin() {
  const { user, cargando, logout } = useAuth()
  const puede = user && (user.rol === 'superadmin' || (user.rol === 'admin_modulo' && user.bloques?.some((b) => b.codigo === 'G5')))
  // undefined = revisando la sesión; null = sin sesión o sin permiso.
  const usuario = cargando ? undefined : puede ? user : null
  const [seccion, setSeccion] = useState('resumen')
  const [nombres, setNombres] = useState({})
  const [novedades, setNovedades] = useState(null)
  // Cada vez que llega algo nuevo cambia `version` y la sección abierta vuelve a cargar.
  const [version, setVersion] = useState(0)
  const vistas = useRef(null)

  const salir = useCallback(
    (aviso) => {
      logout()
      if (aviso) toast.error(aviso)
    },
    [logout],
  )

  /** Cualquier 401/403 cierra la sesión; lo demás se avisa. */
  const alFallar = useCallback(
    (error) => {
      if (error.estado === 401 || error.estado === 403) salir('Tu sesión terminó. Vuelve a ingresar.')
      else toast.error('No se pudo completar', { description: error.message })
    },
    [salir],
  )

  // Nombres de los emprendedores para mostrar en catálogo y solicitudes.
  const cargarNombres = useCallback(
    () =>
      apiAdmin
        .emprendedores()
        .then(({ emprendedores }) =>
          setNombres(Object.fromEntries(emprendedores.map((e) => [e.id, e.nombre]))),
        )
        .catch(alFallar),
    [alFallar],
  )
  useEffect(() => {
    if (usuario) cargarNombres()
  }, [usuario, cargarNombres])

  useEffect(() => {
    document.title = 'Administración · Experiencias Vivas Cusco'
  }, [])

  // Cada 20 s: solicitudes de cualquier emprendedor y productos que esperan revisión.
  // La primera respuesta solo marca el punto de partida; se avisa de lo que llegue después.
  const revisarNovedades = useCallback(async () => {
    let n
    try {
      n = await apiAdmin.novedades()
    } catch (error) {
      if (error.estado === 401 || error.estado === 403) alFallar(error)
      return
    }
    setNovedades(n)
    const previas = vistas.current
    vistas.current = {
      solicitud: n.ultima_solicitud_id,
      borrador: n.ultimo_borrador_id,
    }
    if (!previas) return

    const avisos = []
    if (n.ultima_solicitud_id > previas.solicitud && n.ultima_solicitud) {
      const s = n.ultima_solicitud
      const tipo = s.tipo_operacion === 'reserva_quinta' ? 'Nueva reserva' : 'Nuevo pedido'
      avisos.push({
        titulo: `${tipo} de ${s.cliente_nombre}`,
        cuerpo: `Para ${nombres[s.emprendedor_usuario_id] ?? 'un emprendedor'}.`,
        etiqueta: `admin-solicitud-${s.id}`,
        seccion: 'solicitudes',
        accion: 'Ver solicitudes',
      })
    }
    if (n.ultimo_borrador_id > previas.borrador && n.ultimo_borrador) {
      const b = n.ultimo_borrador
      avisos.push({
        titulo: `Producto por revisar: ${b.titulo}`,
        cuerpo: `Lo subió ${nombres[b.usuario_id] ?? 'un emprendedor'}. Publícalo o déjalo en revisión.`,
        etiqueta: `admin-borrador-${b.id}`,
        seccion: 'catalogo',
        accion: 'Revisar',
      })
    }
    if (!avisos.length) return
    setVersion((v) => v + 1)
    for (const a of avisos) {
      toast(a.titulo, {
        id: a.etiqueta,
        description: a.cuerpo,
        action: { label: a.accion, onClick: () => setSeccion(a.seccion) },
      })
      avisarNavegador({ ...a, destino: '/experiencias/admin' })
    }
  }, [alFallar, nombres])
  useSondeo(revisarNovedades, { activo: Boolean(usuario) })

  const porAtender = usuario && novedades ? novedades.solicitudes_pendientes + novedades.borradores : 0
  useEffect(() => {
    contadorEnTitulo(porAtender)
  }, [porAtender])

  if (usuario === undefined) return <main className="min-h-svh bg-hueso" aria-busy="true" />
  if (!usuario) return <Ingreso conCuenta={Boolean(user)} />

  const props = { nombres, alFallar, irA: setSeccion }

  return (
    <div className="min-h-[70svh] bg-hueso">
      <header className="relative z-30 border-b border-linea bg-hueso/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <p className="flex items-baseline gap-3">
            <span className="font-serif text-[1.375rem] leading-none text-acento">Experiencias Vivas</span>
            <span className="hidden text-[0.9375rem] font-semibold text-tinta-2 sm:inline">
              Administración
            </span>
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden text-[0.9375rem] text-tinta-2 md:inline">{usuario.email}</span>
            <Boton tamano="sm" variante="secundario" onClick={() => salir()}>
              <LogOut className="size-4" strokeWidth={2.25} /> Salir
            </Boton>
          </div>
        </div>
        <nav aria-label="Secciones" className="mx-auto max-w-6xl overflow-x-auto px-4 pb-3 sm:px-8">
          <ul className="flex w-max gap-2">
            {SECCIONES.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setSeccion(s.id)}
                  aria-current={seccion === s.id ? 'page' : undefined}
                  className={`h-10 cursor-pointer rounded-full px-4 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-150 ${
                    seccion === s.id
                      ? 'bg-carbon text-hueso'
                      : 'text-tinta-2 hover:bg-crema hover:text-carbon'
                  }`}
                >
                  {s.texto}
                  {s.contador && novedades?.[s.contador] > 0 && (
                    <span
                      className={`ml-2 inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm tabular-nums ${
                        seccion === s.id ? 'bg-hueso text-carbon' : 'bg-acento text-white'
                      }`}
                    >
                      {novedades[s.contador]}
                      <span className="sr-only"> {s.etiqueta}</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={`${seccion}-${version}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_SALIDA }}
          className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14"
        >
          <ActivarAvisos
            className="mb-8 max-w-2xl"
            texto="Recibe un aviso cuando llegue una solicitud o un producto por revisar, aunque esta pestaña no esté a la vista."
          />
          {seccion === 'resumen' && <Resumen {...props} />}
          {seccion === 'catalogo' && <CatalogoAdmin {...props} />}
          {seccion === 'solicitudes' && <SolicitudesAdmin {...props} />}
        </motion.main>
      </AnimatePresence>
    </div>
  )
}
