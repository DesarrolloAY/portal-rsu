// Registro de los 6 módulos en el frontend (espejo de la tabla "bloques").
// Archivo del NÚCLEO (G7): solo lectura para G1–G6.
export const MODULOS = [
  { id: 1, codigo: 'G1', slug: 'artesanias', api: 'g1', tipo: 'art_producto',
    nombre: 'Artesanías Culturales', comercial: 'Artesanos Digitales del Cusco', color: '#B5552B', emoji: '🏺',
    lema: 'Cerámica, tallado y retablos hechos a mano' },
  { id: 2, codigo: 'G2', slug: 'gastronomia', api: 'g2', tipo: 'gas_plato',
    nombre: 'Gastronomía y Alimentos', comercial: 'Sabores y Tradiciones del Cusco', color: '#C8892B', emoji: '🍲',
    lema: 'Recetas de familia con sabor cusqueño' },
  { id: 3, codigo: 'G3', slug: 'munecas-juguetes', api: 'g3', tipo: 'mun_producto',
    nombre: 'Muñecas, Juguetes y Peluches', comercial: 'Creaciones con Cariño', color: '#C2507A', emoji: '🧸',
    lema: 'Juguetes tejidos y cosidos con cariño' },
  { id: 4, codigo: 'G4', slug: 'textiles', api: 'g4', tipo: 'tex_producto',
    nombre: 'Textiles y Cuero', comercial: 'Tejiendo Oportunidades', color: '#6B4C9A', emoji: '🧶',
    lema: 'Prendas y mantas con técnicas andinas' },
  { id: 5, codigo: 'G5', slug: 'experiencias', api: 'g5', tipo: 'rec_experiencia',
    nombre: 'Turismo y Recreación', comercial: 'Experiencias Vivas Cusco', color: '#2E7D6B', emoji: '🏞️',
    lema: 'Vivencias guiadas por sus anfitriones' },
  { id: 6, codigo: 'G6', slug: 'productos-naturales', api: 'g6', tipo: 'pn_producto',
    nombre: 'Productos Naturales', comercial: 'Raíces Naturales', color: '#4E7A2E', emoji: '🌿',
    lema: 'Hierbas e infusiones de uso tradicional' },
]

export const moduloPorSlug = (slug) => MODULOS.find((m) => m.slug === slug)
export const moduloPorTipo = (tipo) => MODULOS.find((m) => m.tipo === tipo)

export const formatoSoles = (monto) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(monto) || 0)
