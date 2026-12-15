// Iconos de línea simples (24x24). Uso: <Icono nombre="tienda" />
const TRAZOS = {
  whatsapp: [<path key="a" d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.6z" />, <path key="b" d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.3-1.3 2 1-.5 1.8c-3.5.2-8.3-4.6-8.1-8.1L10 7l1 2z" />],
  etiqueta: [<path key="a" d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" />, <circle key="b" cx="7" cy="7" r="1.5" />],
  editar: [<path key="a" d="M12 20h9" />, <path key="b" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />],
  escudo: [<path key="a" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />, <path key="b" d="M9 12l2 2 4-4" />],
  tienda: [<path key="a" d="M3 9l1.5-5h15L21 9" />, <path key="b" d="M3 9h18v11H3z" />, <path key="c" d="M9 20v-6h6v6" />],
  usuarios: [<path key="a" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />, <circle key="b" cx="9" cy="7" r="4" />, <path key="c" d="M22 21v-2a4 4 0 0 0-3-3.87" />, <path key="d" d="M16 3.13a4 4 0 0 1 0 7.75" />],
  usuario: [<path key="a" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />, <circle key="b" cx="12" cy="7" r="4" />],
  libro: [<path key="a" d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />, <path key="b" d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />],
  bolsa: [<path key="a" d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />, <path key="b" d="M3 6h18" />, <path key="c" d="M16 10a4 4 0 0 1-8 0" />],
  buscar: [<circle key="a" cx="11" cy="11" r="7" />, <path key="b" d="M21 21l-4.3-4.3" />],
  mensaje: [<path key="a" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />],
  caja: [<path key="a" d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />, <path key="b" d="M3.3 7L12 12l8.7-5" />, <path key="c" d="M12 22V12" />],
  mas: [<path key="a" d="M12 5v14M5 12h14" />],
  tarjeta: [<rect key="a" x="2" y="5" width="20" height="14" rx="2" />, <path key="b" d="M2 10h20" />],
  imagen: [<rect key="a" x="3" y="3" width="18" height="18" rx="2" />, <circle key="b" cx="8.5" cy="8.5" r="1.5" />, <path key="c" d="M21 15l-5-5L5 21" />],
  ojo: [<path key="a" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />, <circle key="b" cx="12" cy="12" r="3" />],
  ubicacion: [<path key="a" d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />, <circle key="b" cx="12" cy="10" r="3" />],
  salir: [<path key="a" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />, <path key="b" d="M16 17l5-5-5-5" />, <path key="c" d="M21 12H9" />],
  inicio: [<path key="a" d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />, <path key="b" d="M9 22V12h6v10" />],
  calendario: [<rect key="a" x="3" y="4" width="18" height="18" rx="2" />, <path key="b" d="M16 2v4M8 2v4M3 10h18" />],
  izquierda: [<path key="a" d="M15 18l-6-6 6-6" />],
  derecha: [<path key="a" d="M9 18l6-6-6-6" />],
  check: [<path key="a" d="M20 6L9 17l-5-5" />],
  herramienta: [<circle key="a" cx="12" cy="12" r="3" />, <path key="b" d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />],
  telefono: [<rect key="a" x="6" y="2" width="12" height="20" rx="2" />, <path key="b" d="M11 18h2" />],
}

export default function Icono({ nombre, className = 'icono', titulo }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titulo ? undefined : 'true'}
      role={titulo ? 'img' : undefined}
    >
      {titulo && <title>{titulo}</title>}
      {TRAZOS[nombre] || null}
    </svg>
  )
}
