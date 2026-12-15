import { USUARIO_MAMA_BERNA, USUARIO_DON_VIDAL } from './emprendedores'

// Filas de `turismo_catalogo`. Los nombres de columna son idénticos al esquema SQL
// para que la respuesta de la API de Laravel pueda reemplazar este mock sin mapeos.

const base = {
  detalles_adicionales: null,
  unidad_medida: 'unidad',
  disponibilidad_dias: 'Todos los días',
  controla_stock: false,
  stock_disponible: null,
  en_stock: true,
  anticipacion_minima_horas: 0,
  cupo_maximo_personas: null,
  verificado_rsu: true,
  estado_publicacion: 'publicado',
}

export const CATALOGO_INICIAL = [
  // ───────────── Mama Berna · espacios al aire libre ─────────────
  {
    ...base,
    id: 1,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'espacio_recreacional',
    titulo: 'Mesas campestres bajo los sauces',
    descripcion:
      'Sombra natural garantizada bajo sauces centenarios. Ideal para familias que aman la frescura del viento del valle y la vista despejada hacia la huerta.',
    precio_referencial: 0,
    unidad_medida: 'espacio',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
    cupo_maximo_personas: 20,
  },
  {
    ...base,
    id: 2,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'espacio_recreacional',
    titulo: 'Áreas verdes y juegos infantiles',
    descripcion:
      'Césped natural podado, columpios rústicos de madera, resbaladero y espacio abierto para que los niños corran con total libertad y tranquilidad.',
    precio_referencial: 0,
    unidad_medida: 'espacio',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
    cupo_maximo_personas: 30,
  },
  {
    ...base,
    id: 3,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'espacio_recreacional',
    titulo: 'Pérgola privada para celebraciones',
    descripcion:
      'Ambiente techado semiabierto con vista panorámica a los andenes. Exclusivo para aniversarios, reencuentros familiares y cumpleaños inolvidables.',
    precio_referencial: 0,
    unidad_medida: 'espacio',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
    cupo_maximo_personas: 25,
    anticipacion_minima_horas: 48,
  },

  // ───────────── Mama Berna · la carta del fogón ─────────────
  {
    ...base,
    id: 4,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'plato_tipico',
    titulo: 'Chiriuchu tradicional',
    descripcion:
      'El plato bandera de Cusco: fiambre de maíz, gallina de campo, cuy dorado, cecina, torreja, queso andino, cochayuyo y rocoto fresco.',
    precio_referencial: 45.0,
    unidad_medida: 'porción',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
    anticipacion_minima_horas: 24,
  },
  {
    ...base,
    id: 5,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'plato_tipico',
    titulo: 'Lechón al horno con tamal',
    descripcion:
      'Piel crocante y carne suave marinada en chicha y hierbas de la huerta. Acompañado de tamal cusqueño tibio y moraya al vapor.',
    precio_referencial: 40.0,
    unidad_medida: 'porción',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
    anticipacion_minima_horas: 48,
  },
  {
    ...base,
    id: 6,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'plato_tipico',
    titulo: 'Cuy chactado campestre',
    descripcion:
      'Dorado entero bajo piedra volcánica. Textura ultra crocante con papas nativas doradas y zarza criolla refrescante con hierbabuena.',
    precio_referencial: 50.0,
    unidad_medida: 'porción',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
    anticipacion_minima_horas: 24,
  },
  {
    ...base,
    id: 7,
    usuario_id: USUARIO_MAMA_BERNA,
    tipo_item: 'plato_tipico',
    titulo: 'Jarra de chicha de jora',
    descripcion:
      'Jarra de barro con chicha de maíz jora fermentada artesanalmente en la casa, fresca y ligeramente espumosa, para compartir en la mesa (1 litro).',
    precio_referencial: 15.0,
    unidad_medida: 'jarra',
    disponibilidad_dias: 'Sábados, Domingos y Feriados',
  },

  // ───────────── Don Vidal · hierbas aromáticas y mates ─────────────
  {
    ...base,
    id: 8,
    usuario_id: USUARIO_DON_VIDAL,
    tipo_item: 'hierba_medicinal',
    titulo: 'Atado de muña fresca de altura',
    descripcion:
      'Aroma penetrante y mentolado, cosechada en laderas soleadas. Tradicionalmente usada para acompañar la altura y asentar el estómago tras comidas contundentes.',
    detalles_adicionales:
      'Infusión: reposa 2 a 3 ramitas en agua recién hervida durante 5 minutos, tapa la taza y bebe tibia después de las comidas.',
    precio_referencial: 6.0,
    unidad_medida: 'atado',
  },
  {
    ...base,
    id: 9,
    usuario_id: USUARIO_DON_VIDAL,
    tipo_item: 'hierba_medicinal',
    titulo: 'Pack digestivo de chachacoma y cedrón',
    descripcion:
      'Combinación equilibrada de chachacoma de roca y cedrón de huerta. Secado lento a la sombra para conservar sus aceites esenciales y su fragancia cítrica.',
    detalles_adicionales:
      'Infusión: hierve 1 litro de agua, retira del fuego, añade una cucharada de la mezcla y deja reposar tapado 7 minutos. Ideal antes de dormir.',
    precio_referencial: 12.0,
    unidad_medida: 'bolsa de 50 g',
  },
  {
    ...base,
    id: 10,
    usuario_id: USUARIO_DON_VIDAL,
    tipo_item: 'hierba_medicinal',
    titulo: 'Hojas de coca seleccionadas',
    descripcion:
      'Hojas enteras, verdes y tiernas, escogidas una a una para ofrendas tradicionales, caminatas en altura e infusiones reconfortantes.',
    detalles_adicionales:
      'Infusión: 8 a 10 hojas en una taza de agua caliente por 4 minutos. Para el kintu, elige tres hojas perfectas y ofrécelas con respeto.',
    precio_referencial: 10.0,
    unidad_medida: 'bolsa de 30 g',
  },

  // ───────────── Don Vidal · artesanías y tallados ─────────────
  {
    ...base,
    id: 11,
    usuario_id: USUARIO_DON_VIDAL,
    tipo_item: 'artesania',
    titulo: 'Cucharas y tupus tallados en quishuar',
    descripcion:
      'Juego tallado a mano con vetas visibles y acabado en aceite natural. Cada pieza conserva la forma de la rama: no hay dos iguales en tu cocina.',
    detalles_adicionales: 'Madera de quishuar curada al natural durante 6 meses.',
    precio_referencial: 25.0,
    unidad_medida: 'juego',
    controla_stock: true,
    stock_disponible: 3,
  },
  {
    ...base,
    id: 12,
    usuario_id: USUARIO_DON_VIDAL,
    tipo_item: 'artesania',
    titulo: 'Mortero rústico en piedra de río y madera',
    descripcion:
      'Base de madera maciza trabajada con pulido suave y mazo de piedra de río. Diseñado para machacar hierbas aromáticas secas, ajíes del valle y sal de Maras.',
    detalles_adicionales: 'Piedra recogida del río Huatanay y madera de eucalipto curada.',
    precio_referencial: 45.0,
    unidad_medida: 'pieza',
    controla_stock: true,
    stock_disponible: 2,
  },
  {
    ...base,
    id: 13,
    usuario_id: USUARIO_DON_VIDAL,
    tipo_item: 'artesania',
    titulo: 'Chumpi tejido con tintes naturales',
    descripcion:
      'Faja chumpi tejida en telar de cintura por la familia de Don Vidal. Lana de oveja teñida con cochinilla, chilca y nogal; cada motivo cuenta una historia de la comunidad.',
    detalles_adicionales: 'Tejido por encargo: una pieza toma cerca de tres semanas.',
    precio_referencial: 85.0,
    unidad_medida: 'pieza',
    controla_stock: true,
    stock_disponible: 1,
  },
]

// Etiquetas de presentación (no viven en la BD): sello corto sobre la foto de cada hierba.
export const SELLO_HIERBA = {
  8: 'Recolectada a 3,800 msnm',
  9: 'Secado lento a la sombra',
  10: 'Hoja entera seleccionada',
}
