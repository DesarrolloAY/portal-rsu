// Cliente del módulo G5 contra la API del portal (/api/g5). Usa la sesión del portal
// (token de Sanctum en localStorage 'rsu_token'): ya no hay login propio.
//
// Las vistas originales trabajan con la forma de datos de la primera versión
// (id, usuario_id, catalogo_id, emprendedor_usuario_id...). Aquí se traduce entre esa forma
// y las tablas tur_ del portal (id_catalogo, id_emprendedor...), así las vistas no cambian.
import { TOKEN_KEY } from '../../../core/api/client'
import { EMPRENDEDORES } from '../data/emprendedores'

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api').replace(/\/$/, '')

/** El token lo maneja el portal (useAuth). Aquí solo se lee; cerrar sesión es del núcleo. */
const almacen = {
  leer() {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  guardar() {},
}
export const token = almacen
export const tokenAdmin = almacen

/** Error con el mensaje que devuelve Laravel (validación, 401, 404…). */
export class ErrorApi extends Error {
  constructor(mensaje, estado, errores = {}) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

async function pedir(metodo, ruta, cuerpo) {
  const cabeceras = { Accept: 'application/json' }
  const esArchivo = cuerpo instanceof FormData
  if (cuerpo && !esArchivo) cabeceras['Content-Type'] = 'application/json'
  const t = almacen.leer()
  if (t) cabeceras.Authorization = `Bearer ${t}`

  let respuesta
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: esArchivo ? cuerpo : cuerpo ? JSON.stringify(cuerpo) : undefined,
    })
  } catch {
    throw new ErrorApi('No hay conexión con el servidor.', 0)
  }

  const datos = await respuesta.json().catch(() => ({}))
  if (respuesta.status === 429) {
    throw new ErrorApi('Hiciste esto varias veces seguidas. Espera un minuto y vuelve a intentarlo.', 429)
  }
  if (!respuesta.ok) {
    const primero = Object.values(datos.errors ?? {})[0]?.[0]
    throw new ErrorApi(primero ?? datos.message ?? 'El servidor no pudo atender la solicitud.', respuesta.status, datos.errors)
  }
  return datos
}

// ---------- Traducción entre emprendedores del portal y los perfiles del diseño ----------
// data/emprendedores.js identifica a cada emprendedor con un número fijo (1 y 2).
const CODIGO_A_USUARIO = { 'G5-E01': 1, 'G5-E02': 2 }
const aUsuario = new Map() // id_emprendedor → usuario_id del diseño
const aEmprendedor = new Map() // usuario_id del diseño → id_emprendedor
const usuarioDe = (idEmprendedor) => aUsuario.get(idEmprendedor) ?? 1000 + idEmprendedor
const emprendedorDe = (usuarioId) => aEmprendedor.get(usuarioId) ?? usuarioId - 1000

function registrarEmprendedores(lista) {
  for (const e of lista) {
    const u = CODIGO_A_USUARIO[e.codigo] ?? 1000 + e.id_emprendedor
    aUsuario.set(e.id_emprendedor, u)
    aEmprendedor.set(u, e.id_emprendedor)
    usarNumeroDeLaBase(EMPRENDEDORES[u], e.telefono_whatsapp)
  }
}

/** El número que edita el admin del grupo reemplaza al escrito en data/emprendedores.js. */
function usarNumeroDeLaBase(perfil, numero) {
  if (!perfil || !/^9\d{8}$/.test(numero ?? '')) return
  perfil.whatsapp = `51${numero}`
  perfil.telefono_visible = `+51 ${numero.slice(0, 3)} ${numero.slice(3, 6)} ${numero.slice(6)}`
}
let cargaEmprendedores = null
const asegurarEmprendedores = () =>
  (cargaEmprendedores ??= pedir('GET', '/g5/emprendedores')
    .then((d) => registrarEmprendedores(d.emprendedores))
    .catch((e) => {
      cargaEmprendedores = null
      throw e
    }))

const galeria = (g) => ({ ...g, id: g.id_galeria, catalogo_id: g.id_catalogo })
const item = (i) =>
  i && { ...i, id: i.id_catalogo, usuario_id: usuarioDe(i.id_emprendedor), galerias: (i.galerias ?? []).map(galeria) }
const solicitud = (s) => s && { ...s, id: s.id_solicitud, emprendedor_usuario_id: usuarioDe(s.id_emprendedor) }
const detalle = (d) => ({ ...d, id: d.id_detalle, solicitud_id: d.id_solicitud, catalogo_id: d.id_catalogo })
const consulta = (c) =>
  c && { ...c, id: c.id_consulta, emprendedor_usuario_id: usuarioDe(c.id_emprendedor), catalogo_id: c.id_catalogo }

function panelDesde(d) {
  registrarEmprendedores(d.emprendedores)
  return {
    catalogo: d.catalogo.map(item),
    solicitudes: d.solicitudes.map(solicitud),
    solicitud_detalles: d.solicitud_detalles.map(detalle),
    consultas: d.consultas.map(consulta),
    emprendedores: d.emprendedores,
  }
}

const novedadesDesde = (n) => ({
  ...n,
  ultima_solicitud: n.ultima_solicitud && { ...n.ultima_solicitud, id: n.ultima_solicitud.id_solicitud },
  ultima_consulta: n.ultima_consulta && { ...n.ultima_consulta, id: n.ultima_consulta.id_consulta },
})

/** Los campos de producto del formulario original, tal como los espera la API del portal. */
const productoParaApi = (datos) => {
  const { usuario_id, ...resto } = datos
  return usuario_id ? { ...resto, id_emprendedor: emprendedorDe(usuario_id) } : resto
}

export const api = {
  catalogo: async () => {
    await asegurarEmprendedores()
    const { catalogo } = await pedir('GET', '/g5/catalogo')
    return { catalogo: catalogo.map(item) }
  },
  crearSolicitud: async (s, detalles) => {
    await asegurarEmprendedores()
    const { emprendedor_usuario_id, ...resto } = s
    const r = await pedir('POST', '/g5/solicitudes', {
      ...resto,
      id_emprendedor: emprendedorDe(emprendedor_usuario_id),
      detalles: detalles.map((d) => ({
        id_catalogo: d.catalogo_id,
        cantidad: d.cantidad,
        observacion_item: d.observacion_item ?? null,
      })),
    })
    return { solicitud: solicitud(r.solicitud) }
  },
  crearConsulta: async (c) => {
    await asegurarEmprendedores()
    const { emprendedor_usuario_id, catalogo_id, ...resto } = c
    const r = await pedir('POST', '/g5/consultas', {
      ...resto,
      id_emprendedor: emprendedorDe(emprendedor_usuario_id),
      id_catalogo: catalogo_id ?? null,
    })
    return { consulta: consulta(r.consulta) }
  },

  /** Quién ingresó y su panel. Si la cuenta no es de emprendedor, usuario es null. */
  yo: async () => {
    const { user } = await pedir('GET', '/core/auth/me')
    if (user.rol !== 'emprendedor') return { usuario: null, panel: null }
    const datos = await pedir('GET', '/g5/panel')
    const panel = panelDesde(datos)
    const propio = datos.emprendedores[0]
    return {
      panel,
      usuario: {
        id: propio ? usuarioDe(propio.id_emprendedor) : null,
        nombre: propio?.nombre_publico ?? user.name,
        email: user.email,
        rol: user.rol,
      },
    }
  },
  logout: async () => {},

  panel: async () => panelDesde(await pedir('GET', '/g5/panel')),
  novedades: async () => novedadesDesde(await pedir('GET', '/g5/panel/novedades')),
  actualizarItem: async (id, cambios) => ({
    item: item((await pedir('PATCH', `/g5/panel/items/${id}/stock`, cambios)).item),
  }),
  crearProducto: async (datos) => ({
    item: item((await pedir('POST', '/g5/panel/items', productoParaApi(datos))).item),
  }),
  editarProducto: async (id, datos) => ({
    item: item((await pedir('PATCH', `/g5/panel/items/${id}`, productoParaApi(datos))).item),
  }),
  borrarProducto: (id) => pedir('DELETE', `/g5/panel/items/${id}`),
  subirFoto: async (id, archivo, texto_alternativo) => {
    const cuerpo = new FormData()
    cuerpo.append('foto', archivo)
    cuerpo.append('texto_alternativo', texto_alternativo)
    return { item: item((await pedir('POST', `/g5/panel/items/${id}/foto`, cuerpo)).item) }
  },
  actualizarSolicitud: async (id, estado_solicitud) => {
    const r = await pedir('PATCH', `/g5/panel/solicitudes/${id}`, { estado_solicitud })
    return { solicitud: solicitud(r.solicitud), catalogo: r.catalogo.map(item) }
  },
  actualizarConsulta: async (id, estado_atencion) => ({
    consulta: consulta((await pedir('PATCH', `/g5/panel/consultas/${id}`, { estado_atencion })).consulta),
  }),
}

/** Administración del bloque 5 (superadmin o admin_g5) con la misma sesión del portal. */
export const apiAdmin = {
  yo: async () => {
    const { user } = await pedir('GET', '/core/auth/me')
    return { usuario: { id: user.id, nombre: user.name, email: user.email, rol: user.rol } }
  },
  logout: async () => {},
  resumen: async () => {
    const r = await pedir('GET', '/g5/admin/resumen')
    registrarEmprendedores(r.emprendedores)
    return {
      ...r,
      emprendedores: r.emprendedores.map((e) => ({
        ...e,
        id: usuarioDe(e.id_emprendedor),
        nombre: e.emprendimiento,
        activo: true,
      })),
    }
  },
  novedades: async () => {
    const n = await pedir('GET', '/g5/admin/novedades')
    return {
      ...n,
      ultimo_borrador: n.ultimo_borrador_id ? { id: n.ultimo_borrador_id, titulo: 'un producto nuevo', usuario_id: null } : null,
      ultima_solicitud: n.ultima_solicitud && {
        ...n.ultima_solicitud,
        id: n.ultima_solicitud.id_solicitud,
        emprendedor_usuario_id: usuarioDe(n.ultima_solicitud.id_emprendedor),
      },
    }
  },
  /** Nombres para mostrar; las cuentas las administra el núcleo (Grupo 7). */
  emprendedores: async () => {
    const r = await pedir('GET', '/g5/admin/resumen')
    registrarEmprendedores(r.emprendedores)
    return { emprendedores: r.emprendedores.map((e) => ({ id: usuarioDe(e.id_emprendedor), nombre: e.nombre })) }
  },
  catalogo: async () => panelDesde(await pedir('GET', '/g5/admin')),
  actualizarItem: async (id, cambios) => ({
    item: item((await pedir('PATCH', `/g5/admin/items/${id}/publicacion`, cambios)).item),
  }),
  /** Las vistas esperan cada solicitud con sus detalles y el título de cada ítem. */
  solicitudes: async (filtros = {}) => {
    const q = filtros.emprendedor ? `?emprendedor=${emprendedorDe(Number(filtros.emprendedor))}` : ''
    const d = panelDesde(await pedir('GET', `/g5/admin${q}`))
    const titulo = (id) => d.catalogo.find((c) => c.id === id)?.titulo
    return {
      solicitudes: d.solicitudes
        .filter((s) => !filtros.estado || s.estado_solicitud === filtros.estado)
        .map((s) => ({
          ...s,
          detalles: d.solicitud_detalles
            .filter((x) => x.solicitud_id === s.id)
            .map((x) => ({ ...x, catalogo: { id: x.catalogo_id, titulo: titulo(x.catalogo_id) } })),
        })),
    }
  },
}
