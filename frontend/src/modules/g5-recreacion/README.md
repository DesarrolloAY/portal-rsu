# Front G5 · Experiencias Vivas Cusco (`/experiencias/*`)

Carpeta propiedad del Grupo 5. No modifica `src/core` ni `App.jsx`, y no agrega dependencias:
React + react-router + Tailwind del portal, con estilos propios bajo la clase `.g5` (`g5.css`).

| Ruta | Archivo | Quién |
|---|---|---|
| `/experiencias` | `pages/Portada.jsx` | Público |
| `/experiencias/:slug` | `pages/Emprendedor.jsx` + `components/FormSolicitud.jsx`, `FormConsulta.jsx` | Público (sin cuenta) |
| `/experiencias/panel` | `pages/Panel.jsx` modo `panel` | Usuario con rol `emprendedor` vinculado al bloque 5 |
| `/experiencias/admin` | `pages/Panel.jsx` modo `admin` | `superadmin` o `admin_g5` |

- **Sin login propio**: los paneles usan `useAuth()` del núcleo; si no hay sesión abren el ingreso del portal.
- `lib.js`: llamadas a `/api/g5` con el cliente del núcleo, subida de fotos con `FormData` (el cliente del núcleo solo manda JSON),
  formato, reglas de stock y mensajes de WhatsApp. `PERFIL` guarda por código (G5-E01, G5-E02) lo que la tabla
  `emprendedores` no tiene: horario, dirección, puntos de entrega y si reciben reservas o pedidos.
- Los paneles revisan `/novedades` cada 15 s y avisan cuando llega una solicitud o duda nueva.
