// Fotos referenciales de Wikimedia Commons (licencias libres) mientras llegan las fotos propias
// de cada emprendimiento. Al tener las reales, reemplaza `url_imagen` en galerias.js y
// `imagen_portada` / `imagen_retrato` en emprendedores.js; este archivo y sus créditos se van con ellas.

/** URL estable de Commons. Usa anchos estándar de miniatura (960, 1280, 1920): otros devuelven el original. */
export const fotoCommons = (archivo, ancho = 1280) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(archivo)}?width=${ancho}`

export const FOTOS = {
  tipon: { archivo: 'Incan Terraces in Tipon, Perú.jpg', autor: 'Charlesdarling', licencia: 'CC0' },
  valle: { archivo: 'Holy Valley Peru Peru 93.jpg', autor: 'Arabsalam', licencia: 'CC BY-SA 4.0' },
  tiponDesdeArriba: {
    archivo: 'Peru - Cusco Sacred Valley & Incan Ruins 116 - looking down from Tipón (6954856292).jpg',
    autor: 'McKay Savage',
    licencia: 'CC BY 2.0',
  },
  tiponPasto: { archivo: 'Terracing, Tipon.jpg', autor: 'James Preston', licencia: 'CC BY 2.0' },
  tiponAndenes: { archivo: 'Tipon monumental terraces 2 DSC 4766.jpg', autor: 'Aga Khan (IT)', licencia: 'CC BY-SA 4.0' },
  fogon: { archivo: 'Interior Picanteria Queswa Wasi 3.jpg', autor: 'Ordzonhyd Rudyard Tarco Palomino', licencia: 'CC BY-SA 4.0' },
  chiriuchu: { archivo: 'Chiriuchu.jpg', autor: 'Chalisimo5', licencia: 'CC BY-SA 4.0' },
  lechon: { archivo: 'Lechón, tamal, moraya y rocoto relleno en el Cusco.jpg', autor: 'Chalisimo5', licencia: 'CC BY-SA 4.0' },
  cuy: { archivo: 'Cuy Chactado.jpg', autor: 'MovEditor', licencia: 'CC BY-SA 4.0' },
  chicha: { archivo: 'Picanterías cusqueñas 05.jpg', autor: 'Johnattan Rupire', licencia: 'CC BY-SA 4.0' },
  muna: { archivo: 'Muña en el Parque Lítico de Huaraz.jpg', autor: 'Evavequ', licencia: 'CC BY-SA 4.0' },
  munaSilvestre: {
    archivo: 'Muña creciendo de manera silvestre en la quebrada de Aquilpo.jpg',
    autor: 'Lidsay Brito',
    licencia: 'CC BY-SA 4.0',
  },
  chachacoma: { archivo: 'Escallonia resinosa (Hojas de Cachacomo).jpg', autor: 'Mockingbird291', licencia: 'CC BY-SA 4.0' },
  coca: { archivo: 'Kintu (unión de tres hojas de coca).jpg', autor: 'Raffanat', licencia: 'CC BY-SA 4.0' },
  cucharas: { archivo: 'Cucharas de madera.JPG', autor: 'Adrián Cerón', licencia: 'CC BY-SA 4.0' },
  mortero: { archivo: 'Wooden mortar and pestle from the Philippines.jpg', autor: 'Obsidian Soul', licencia: 'CC0' },
  tejidos: {
    archivo: 'Andean textile bags stall at the Mercado Artesanal de Pisac in Cusco, Peru.jpg',
    autor: 'H.dav.are',
    licencia: 'CC BY-SA 4.0',
  },
  sanPedro: { archivo: 'San Pedro Market in Cusco, Peru.jpg', autor: 'Ashim D’Silva', licencia: 'CC0' },
  sanJeronimo: { archivo: 'Plaza Mayor de San Jerónimo, Cusco 2.jpg', autor: 'Chalisimo5', licencia: 'CC BY-SA 4.0' },
  valleSur: { archivo: 'BELLEZA DEL VALLE SUR RUMBO A SICUANI CUSCO.jpg', autor: 'Phao25', licencia: 'CC BY 4.0' },
}

export const urlDe = (clave, ancho) => fotoCommons(FOTOS[clave].archivo, ancho)
