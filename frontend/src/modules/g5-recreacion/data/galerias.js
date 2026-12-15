import { urlDe } from './fotos'

// Filas de `turismo_galerias` (portada de cada ítem del catálogo).
// Por ahora apuntan a fotos referenciales de Wikimedia Commons (ver fotos.js);
// cambia `url_imagen` por /img/... cuando lleguen las fotos propias.

const fila = (id, clave, texto_alternativo) => ({
  id,
  catalogo_id: id,
  url_imagen: urlDe(clave, 960),
  es_portada: true,
  texto_alternativo,
  orden_visualizacion: 1,
})

export const GALERIAS = [
  fila(1, 'tiponPasto', 'Prado verde junto a los andenes de Tipón'),
  fila(2, 'tiponAndenes', 'Explanada de césped frente a los andenes de Tipón'),
  fila(3, 'tiponDesdeArriba', 'Vista del valle desde lo alto de Tipón'),
  fila(4, 'chiriuchu', 'Plato de chiriuchu con cuy, gallina, torreja, cochayuyo y rocoto'),
  fila(5, 'lechon', 'Lechón al horno con tamal, moraya y rocoto relleno'),
  fila(6, 'cuy', 'Cuy chactado dorado con papas y zarza criolla'),
  fila(7, 'chicha', 'Vasos de chicha de jora en una picantería cusqueña'),
  fila(8, 'muna', 'Ramas de muña fresca'),
  fila(9, 'chachacoma', 'Hojas de chachacoma'),
  fila(10, 'coca', 'Tres hojas de coca enteras sostenidas en la mano'),
  fila(11, 'cucharas', 'Cucharas y cuencos tallados en madera'),
  fila(12, 'mortero', 'Morteros de madera con su mazo'),
  fila(13, 'tejidos', 'Tejidos andinos de colores en un puesto de Pisac'),
]

// Fotos que llegan con el catálogo de la API (incluidas las que suben los emprendedores).
const DE_LA_API = new Map()

/** Guarda la portada de cada ítem que trae `galerias` desde la API. */
export function registrarGalerias(items) {
  for (const item of items) {
    if (!Array.isArray(item.galerias)) continue
    const portada = item.galerias.find((g) => g.es_portada) ?? item.galerias[0]
    if (portada) DE_LA_API.set(item.id, portada)
    else DE_LA_API.delete(item.id)
  }
}

// Para un producto que todavía no tiene foto.
const SIN_FOTO = { url_imagen: urlDe('valleSur', 960), texto_alternativo: '', es_portada: true }

/** Portada de un ítem del catálogo: la de la API, la local o una foto del valle mientras no tenga. */
export const portadaDe = (catalogo_id) =>
  DE_LA_API.get(catalogo_id) ??
  GALERIAS.find((g) => g.catalogo_id === catalogo_id && g.es_portada) ??
  SIN_FOTO

/** Si el ítem ya tiene una foto propia (de la API o local). */
export const tieneFoto = (catalogo_id) =>
  DE_LA_API.has(catalogo_id) || GALERIAS.some((g) => g.catalogo_id === catalogo_id)
