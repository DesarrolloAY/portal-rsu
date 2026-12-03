import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { toast } from '../vendor/toast'
import { CATALOGO_INICIAL } from '../data/catalogo'
import { USUARIO_MAMA_BERNA, USUARIO_DON_VIDAL } from '../data/emprendedores'
import { CONSULTAS_SEMILLA, DETALLES_SEMILLA, SOLICITUDES_SEMILLA } from '../data/semillas'
import { api, token } from '../lib/api'
import { registrarGalerias } from '../data/galerias'
import { avisarNavegador, contadorEnTitulo } from '../lib/avisos'
import { useSondeo } from '../hooks/useSondeo'

const TOPE_SIN_STOCK = 40

/** Unidades máximas que se pueden pedir de un ítem del catálogo. */
export const topeDe = (item) => (item.controla_stock ? (item.stock_disponible ?? 0) : TOPE_SIN_STOCK)

/** Un ítem se puede pedir si está marcado en stock y, si controla stock, quedan unidades. */
export const disponible = (item) => item.en_stock && topeDe(item) > 0

const estadoInicial = {
  catalogo: CATALOGO_INICIAL,
  // Carrito por emprendedor: filas con forma de `turismo_solicitud_detalles`.
  carritos: { [USUARIO_MAMA_BERNA]: [], [USUARIO_DON_VIDAL]: [] },
  solicitudes: SOLICITUDES_SEMILLA,
  solicitud_detalles: DETALLES_SEMILLA,
  consultas: CONSULTAS_SEMILLA,
  // 'cargando' → 'conectada' (datos de la API de Laravel) o 'demo' (sin API: datos locales).
  conexion: 'cargando',
  // Emprendedor que ingresó al panel: { id, nombre, email }.
  sesion: null,
}

/** Reemplaza filas por id (las que vienen de la API) y deja las demás como están. */
const reemplazar = (filas, nuevas) => {
  const porId = new Map(nuevas.map((n) => [n.id, n]))
  return filas.map((f) => porId.get(f.id) ?? f)
}

const siguienteId = (filas) => filas.reduce((max, f) => Math.max(max, f.id), 0) + 1

/** Ajusta todos los carritos a lo que el catálogo permite pedir ahora mismo. */
const sanearCarritos = (carritos, catalogo) =>
  Object.fromEntries(
    Object.entries(carritos).map(([usuario, lineas]) => [
      usuario,
      lineas
        .map((linea) => {
          const item = catalogo.find((c) => c.id === linea.catalogo_id)
          if (!item || !disponible(item)) return null
          return { ...linea, cantidad: Math.min(linea.cantidad, topeDe(item)) }
        })
        .filter(Boolean),
    ]),
  )

function reducer(estado, accion) {
  switch (accion.type) {
    case 'CAMBIAR_CANTIDAD': {
      const { catalogo_id, delta } = accion
      const item = estado.catalogo.find((c) => c.id === catalogo_id)
      if (!item || (delta > 0 && !disponible(item))) return estado
      const lineas = estado.carritos[item.usuario_id]
      const actual = lineas.find((l) => l.catalogo_id === catalogo_id)
      const cantidad = Math.min((actual?.cantidad ?? 0) + delta, topeDe(item))
      let nuevas
      if (cantidad <= 0) nuevas = lineas.filter((l) => l.catalogo_id !== catalogo_id)
      else if (actual) nuevas = lineas.map((l) => (l.catalogo_id === catalogo_id ? { ...l, cantidad } : l))
      else
        nuevas = [
          ...lineas,
          {
            catalogo_id,
            cantidad,
            precio_unitario_historico: item.precio_referencial,
          },
        ]
      return {
        ...estado,
        carritos: { ...estado.carritos, [item.usuario_id]: nuevas },
      }
    }

    case 'QUITAR_ITEM': {
      const { usuario_id, catalogo_id } = accion
      return {
        ...estado,
        carritos: {
          ...estado.carritos,
          [usuario_id]: estado.carritos[usuario_id].filter((l) => l.catalogo_id !== catalogo_id),
        },
      }
    }

    case 'ALTERNAR_STOCK': {
      const catalogo = estado.catalogo.map((c) => {
        if (c.id !== accion.id) return c
        const en_stock = !c.en_stock
        // Al reactivar una pieza con stock en cero, se asume que hay al menos una.
        const stock_disponible = en_stock && c.controla_stock && !c.stock_disponible ? 1 : c.stock_disponible
        return { ...c, en_stock, stock_disponible }
      })
      return {
        ...estado,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
      }
    }

    case 'AJUSTAR_STOCK': {
      const catalogo = estado.catalogo.map((c) => {
        if (c.id !== accion.id) return c
        const stock_disponible = Math.max(0, (c.stock_disponible ?? 0) + accion.delta)
        return { ...c, stock_disponible, en_stock: stock_disponible > 0 }
      })
      return {
        ...estado,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
      }
    }

    case 'REGISTRAR_SOLICITUD': {
      const id = siguienteId(estado.solicitudes)
      let detalleId = siguienteId(estado.solicitud_detalles)
      const solicitud = {
        cliente_email: null,
        canal_notificacion: 'web_y_whatsapp',
        estado_solicitud: 'pendiente',
        ...accion.solicitud,
        id,
      }
      const detalles = accion.detalles.map((d) => ({
        observacion_item: null,
        ...d,
        id: detalleId++,
        solicitud_id: id,
      }))
      return {
        ...estado,
        solicitudes: [solicitud, ...estado.solicitudes],
        solicitud_detalles: [...estado.solicitud_detalles, ...detalles],
        carritos: {
          ...estado.carritos,
          [solicitud.emprendedor_usuario_id]: [],
        },
      }
    }

    case 'ESTADO_SOLICITUD': {
      const solicitud = estado.solicitudes.find((s) => s.id === accion.id)
      if (!solicitud) return estado
      let catalogo = estado.catalogo
      // Al confirmar un pedido se descuenta el stock de las piezas que lo controlan.
      if (accion.estado === 'confirmada' && solicitud.estado_solicitud === 'pendiente') {
        catalogo = catalogo.map((c) => {
          const detalle = estado.solicitud_detalles.find(
            (d) => d.solicitud_id === solicitud.id && d.catalogo_id === c.id,
          )
          if (!detalle || !c.controla_stock) return c
          const stock_disponible = Math.max(0, (c.stock_disponible ?? 0) - detalle.cantidad)
          return {
            ...c,
            stock_disponible,
            en_stock: c.en_stock && stock_disponible > 0,
          }
        })
      }
      return {
        ...estado,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
        solicitudes: estado.solicitudes.map((s) =>
          s.id === accion.id ? { ...s, estado_solicitud: accion.estado } : s,
        ),
      }
    }

    case 'REGISTRAR_CONSULTA':
      return {
        ...estado,
        consultas: [
          {
            catalogo_id: null,
            respuesta_emprendedor: null,
            estado_atencion: 'no_leido',
            ...accion.consulta,
            id: siguienteId(estado.consultas),
          },
          ...estado.consultas,
        ],
      }

    case 'ATENDER_CONSULTA':
      return {
        ...estado,
        consultas: estado.consultas.map((c) =>
          c.id === accion.id ? { ...c, estado_atencion: 'respondido_whatsapp' } : c,
        ),
      }

    // ── Datos que llegan de la API ──
    case 'CONEXION':
      return { ...estado, conexion: accion.conexion }

    case 'CARGAR_CATALOGO': {
      // Con API real, las solicitudes y dudas de ejemplo no se muestran: son privadas del panel.
      const catalogo = accion.catalogo
      return {
        ...estado,
        conexion: 'conectada',
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
        solicitudes: estado.sesion ? estado.solicitudes : [],
        solicitud_detalles: estado.sesion ? estado.solicitud_detalles : [],
        consultas: estado.sesion ? estado.consultas : [],
      }
    }

    case 'CARGAR_PANEL': {
      // El panel trae también lo no publicado del emprendedor; lo publicado de otros se mantiene.
      const { panel, usuario } = accion
      const ajenos = estado.catalogo.filter((c) => c.usuario_id !== usuario.id)
      const catalogo = [...ajenos, ...panel.catalogo].sort((a, b) => a.id - b.id)
      return {
        ...estado,
        sesion: usuario,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
        solicitudes: panel.solicitudes,
        solicitud_detalles: panel.solicitud_detalles,
        consultas: panel.consultas,
      }
    }

    case 'GUARDAR_ITEM': {
      const existe = estado.catalogo.some((c) => c.id === accion.item.id)
      const catalogo = existe
        ? reemplazar(estado.catalogo, [accion.item])
        : [...estado.catalogo, accion.item].sort((a, b) => a.id - b.id)
      return {
        ...estado,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
      }
    }

    case 'BORRAR_ITEM': {
      const catalogo = estado.catalogo.filter((c) => c.id !== accion.id)
      return {
        ...estado,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
      }
    }

    case 'APLICAR_ITEMS': {
      const catalogo = reemplazar(estado.catalogo, accion.items)
      return {
        ...estado,
        catalogo,
        carritos: sanearCarritos(estado.carritos, catalogo),
      }
    }

    case 'APLICAR_SOLICITUD':
      return {
        ...estado,
        solicitudes: reemplazar(estado.solicitudes, [accion.solicitud]),
      }

    case 'APLICAR_CONSULTA':
      return {
        ...estado,
        consultas: reemplazar(estado.consultas, [accion.consulta]),
      }

    case 'CERRAR_SESION':
      return {
        ...estado,
        sesion: null,
        solicitudes: [],
        solicitud_detalles: [],
        consultas: [],
      }

    default:
      return estado
  }
}

const ExperienciasContext = createContext(null)

export function ExperienciasProvider({ children, avisos = true }) {
  const [estado, despachar] = useReducer(reducer, estadoInicial)
  // Toda fila de catálogo que llega de la API registra su foto antes de pintarse.
  const dispatch = useCallback((accion) => {
    if (accion.catalogo) registrarGalerias(accion.catalogo)
    if (accion.panel?.catalogo) registrarGalerias(accion.panel.catalogo)
    if (accion.items) registrarGalerias(accion.items)
    if (accion.item) registrarGalerias([accion.item])
    despachar(accion)
  }, [])
  // Copia del estado para leerlo dentro de las acciones sin recrearlas en cada render.
  const actual = useRef(estado)
  actual.current = estado

  const recargarPanel = useCallback(async () => {
    try {
      const { usuario, panel } = await api.yo()
      if (!usuario) return false // la cuenta del portal no es de un emprendedor
      dispatch({ type: 'CARGAR_PANEL', usuario, panel })
      return true
    } catch (error) {
      if (error.estado === 401) {
        token.guardar(null)
        dispatch({ type: 'CERRAR_SESION' })
      }
      return false
    }
  }, [])

  // Al abrir el sitio: catálogo real desde la API y, si había sesión, el panel.
  useEffect(() => {
    let vigente = true
    api
      .catalogo()
      .then(({ catalogo }) => {
        if (!vigente) return
        dispatch({ type: 'CARGAR_CATALOGO', catalogo })
        if (token.leer()) recargarPanel()
      })
      .catch(() => vigente && dispatch({ type: 'CONEXION', conexion: 'demo' }))
    return () => {
      vigente = false
    }
  }, [recargarPanel, dispatch])

  // Novedades del emprendedor: si el servidor tiene una solicitud o duda más nueva que
  // la última del panel, se recarga y se avisa. Comparar contra lo cargado evita avisar
  // dos veces lo mismo y no avisa de lo que ya estaba al ingresar.
  const conSesionActiva = estado.conexion === 'conectada' && Boolean(estado.sesion) && avisos
  const revisarNovedades = useCallback(async () => {
    const { solicitudes, consultas } = actual.current
    const n = await api.novedades()
    const maxId = (filas) => filas.reduce((m, f) => (typeof f.id === 'number' ? Math.max(m, f.id) : m), 0)
    const solicitudNueva = n.ultima_solicitud_id > maxId(solicitudes) ? n.ultima_solicitud : null
    const consultaNueva = n.ultima_consulta_id > maxId(consultas) ? n.ultima_consulta : null
    if (!solicitudNueva && !consultaNueva) return
    await recargarPanel()

    const avisos = []
    if (solicitudNueva) {
      const tipo = solicitudNueva.tipo_operacion === 'reserva_quinta' ? 'Nueva reserva' : 'Nuevo pedido'
      avisos.push({
        titulo: `${tipo} de ${solicitudNueva.cliente_nombre}`,
        cuerpo:
          solicitudNueva.tipo_operacion === 'reserva_quinta'
            ? 'Acéptala o recházala en Solicitudes.'
            : 'Acéptalo o recházalo en Solicitudes.',
        etiqueta: `solicitud-${solicitudNueva.id}`,
      })
    }
    if (consultaNueva) {
      avisos.push({
        titulo: `Nueva duda de ${consultaNueva.remitente_nombre}`,
        cuerpo: 'Respóndela en Dudas.',
        etiqueta: `consulta-${consultaNueva.id}`,
      })
    }
    for (const a of avisos) {
      toast(a.titulo, { description: a.cuerpo, id: a.etiqueta })
      avisarNavegador({ ...a, destino: '/experiencias/panel' })
    }
  }, [recargarPanel])
  useSondeo(revisarNovedades, { activo: conSesionActiva })

  // "(2) " en la pestaña mientras haya solicitudes pendientes o dudas sin leer.
  const porAtender = conSesionActiva
    ? estado.solicitudes.filter((s) => s.estado_solicitud === 'pendiente').length +
      estado.consultas.filter((c) => c.estado_atencion === 'no_leido').length
    : 0
  useEffect(() => {
    contadorEnTitulo(porAtender)
  }, [porAtender])

  const acciones = useMemo(() => {
    const conectada = () => actual.current.conexion === 'conectada'
    const conSesion = () => conectada() && actual.current.sesion

    /** Si el servidor rechaza un cambio del panel, avisa y vuelve a lo que dice la base. */
    const fallo = (error) => {
      toast.error('No se guardó el cambio', { description: error.message })
      recargarPanel()
    }

    return {
      cambiarCantidad: (catalogo_id, delta) => dispatch({ type: 'CAMBIAR_CANTIDAD', catalogo_id, delta }),
      quitarItem: (usuario_id, catalogo_id) => dispatch({ type: 'QUITAR_ITEM', usuario_id, catalogo_id }),

      alternarStock: (id) => {
        const item = actual.current.catalogo.find((c) => c.id === id)
        dispatch({ type: 'ALTERNAR_STOCK', id })
        if (conSesion() && item)
          api
            .actualizarItem(id, { en_stock: !item.en_stock })
            .then(({ item: guardado }) => dispatch({ type: 'APLICAR_ITEMS', items: [guardado] }))
            .catch(fallo)
      },
      ajustarStock: (id, delta) => {
        const item = actual.current.catalogo.find((c) => c.id === id)
        dispatch({ type: 'AJUSTAR_STOCK', id, delta })
        if (conSesion() && item)
          api
            .actualizarItem(id, {
              stock_disponible: Math.max(0, (item.stock_disponible ?? 0) + delta),
            })
            .then(({ item: guardado }) => dispatch({ type: 'APLICAR_ITEMS', items: [guardado] }))
            .catch(fallo)
      },

      /** Registra la solicitud. Con API, el servidor recalcula precios y verifica el stock. */
      registrarSolicitud: (solicitud, detalles) => {
        dispatch({ type: 'REGISTRAR_SOLICITUD', solicitud, detalles })
        if (!conectada()) return Promise.resolve(null)
        return api
          .crearSolicitud(solicitud, detalles)
          .then((r) => {
            if (actual.current.sesion?.id === solicitud.emprendedor_usuario_id) recargarPanel()
            return r.solicitud
          })
          .catch((error) => {
            toast.error('No se pudo guardar tu solicitud', {
              description: error.message,
            })
            return null
          })
      },

      cambiarEstadoSolicitud: (id, estado) => {
        dispatch({ type: 'ESTADO_SOLICITUD', id, estado })
        if (conSesion())
          api
            .actualizarSolicitud(id, estado)
            .then((r) => {
              dispatch({ type: 'APLICAR_SOLICITUD', solicitud: r.solicitud })
              dispatch({ type: 'APLICAR_ITEMS', items: r.catalogo })
            })
            .catch(fallo)
      },

      registrarConsulta: (consulta) => {
        dispatch({ type: 'REGISTRAR_CONSULTA', consulta })
        if (conectada())
          api.crearConsulta(consulta).catch((error) =>
            toast.error('No se pudo enviar tu consulta', {
              description: error.message,
            }),
          )
      },

      atenderConsulta: (id) => {
        dispatch({ type: 'ATENDER_CONSULTA', id })
        if (conSesion())
          api
            .actualizarConsulta(id, 'respondido_whatsapp')
            .then((r) => dispatch({ type: 'APLICAR_CONSULTA', consulta: r.consulta }))
            .catch(fallo)
      },

      /** Crea o edita un producto propio. Lanza ErrorApi con los errores por campo. */
      guardarProducto: async (datos, id) => {
        const { item } = id ? await api.editarProducto(id, datos) : await api.crearProducto(datos)
        dispatch({ type: 'GUARDAR_ITEM', item })
        return item
      },
      subirFoto: async (id, archivo, texto) => {
        const { item } = await api.subirFoto(id, archivo, texto)
        dispatch({ type: 'GUARDAR_ITEM', item })
        return item
      },
      borrarProducto: async (id) => {
        await api.borrarProducto(id)
        dispatch({ type: 'BORRAR_ITEM', id })
      },

      /** El ingreso es el del portal; esto recarga el panel con la sesión ya iniciada. */
      recargarPanel,
      cerrarSesion: () => {
        token.guardar(null)
        dispatch({ type: 'CERRAR_SESION' })
      },
    }
  }, [recargarPanel, dispatch])

  const valor = useMemo(() => ({ ...estado, ...acciones }), [estado, acciones])
  return <ExperienciasContext.Provider value={valor}>{children}</ExperienciasContext.Provider>
}

export function useExperiencias() {
  const ctx = useContext(ExperienciasContext)
  if (!ctx) throw new Error('useExperiencias debe usarse dentro de <ExperienciasProvider>')
  return ctx
}
