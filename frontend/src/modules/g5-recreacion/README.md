# Front G5 · Experiencias Vivas Cusco (`/experiencias/*`)

Carpeta propiedad del Grupo 5. Es el diseño original de Experiencias Vivas (vistas, componentes y estilos)
montado dentro del portal. No modifica `src/core`, `App.jsx` ni `package.json`.

| Ruta | Vista | Quién |
|---|---|---|
| `/experiencias` | `views/portada` | Público |
| `/experiencias/mama-berna`, `/experiencias/don-vidal` | `views/mama-berna` (reservas), `views/don-vidal` (pedidos) | Público, sin cuenta |
| `/experiencias/panel` | `views/emprendedor/PanelEmprendedor.jsx` | Usuario `emprendedor` vinculado al bloque 5 |
| `/experiencias/admin` | `views/admin/Admin.jsx` | `superadmin` o `admin_g5` |

`index.jsx` arma las rutas, el proveedor de estado (`store/ExperienciasContext.jsx`) y el contenedor `.g5`.

## Sin dependencias nuevas: `vendor/`

El diseño original usaba framer-motion, lucide-react y sonner. Como `package.json` es del Grupo 7, aquí hay
reemplazos pequeños con la misma forma de uso:

- `vendor/motion.jsx`: `motion.*`, `useScroll`, `useTransform`, `useSpring`, `useReducedMotion`, `MotionConfig`
  y `AnimatePresence`. Anima con la Web Animations API sobre `transform`, para no pisar las clases
  `translate`/`scale` de Tailwind 4. No hace animaciones de salida ni `layout`.
- `vendor/iconos.jsx`: los íconos usados, como SVG con el mismo trazo de Lucide.
- `vendor/toast.jsx`: `toast.success/error/info` y `<Toaster />`.

## Estilos

`g5.css` importa los utilitarios de Tailwind con el tema original como referencia y declara los colores y
fuentes (Anton + Instrument Sans) sobre la clase `.g5`, así no se mezclan con el resto del portal.
El portal usa letra base de 18 px, por eso el diseño se ve un poco más grande que el original (16 px).

## Datos: `lib/api.js`

- Usa la sesión del portal (token `rsu_token`); no hay login propio. El ingreso abre el login del núcleo (`useAuth`).
- Las vistas trabajan con la forma de datos de la primera versión (`id`, `usuario_id`, `catalogo_id`…).
  `api.js` la traduce a las tablas `tur_` (`id_catalogo`, `id_emprendedor`…). G5-E01 es el perfil 1 (Mama Berna)
  y G5-E02 el perfil 2 (Don Vidal).
- `data/` guarda lo que la tabla `emprendedores` no tiene (historia, horario, puntos de entrega, fotos) y sirve
  de respaldo si la API no responde.
- Los paneles revisan `/novedades` cada pocos segundos y avisan cuando llega una solicitud o duda nueva.
- Crear o desactivar cuentas de emprendedor es del Grupo 7, por eso el admin no tiene esa pestaña.
