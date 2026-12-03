# Módulo G4 (frontend) — Textiles y Cuero

Carpeta exclusiva del Grupo 4. Usa los componentes y hooks del Core
(`ModuloCatalogo`, `ProductoCard`, `useCart`, `useAuth`) sin editarlos.

## Estructura

```
g4-textiles/
├─ index.jsx                  Rutas del módulo (ver abajo)
├─ g4-textiles.css            Identidad visual propia ("Tejiendo Oportunidades")
├─ services/api.js            Llamadas a /api/g4/... usando el cliente único del Core
├─ components/AdminGuard.jsx  Protege /admin/* (superadmin o admin_modulo del bloque 4)
└─ pages/
   ├─ ProductoDetalle.jsx     Detalle público: elige talla/color antes de agregar al carrito
   ├─ AdminProductos.jsx      Panel admin_g4: lista de prendas, publicar/ocultar/eliminar
   └─ AdminProductoForm.jsx   Alta/edición + variantes + imágenes + materiales
```

## Rutas (montadas bajo `/textiles/*` desde `App.jsx`, que no se edita)

| Ruta                              | Página            | Acceso                         |
|-----------------------------------|--------------------|--------------------------------|
| `/textiles`                       | Catálogo público   | Público                        |
| `/textiles/producto/:id`          | `ProductoDetalle`  | Público                        |
| `/textiles/admin/productos`       | `AdminProductos`   | `admin_g4` / superadmin        |
| `/textiles/admin/productos/:id`   | `AdminProductoForm`| `admin_g4` / superadmin        |

## Identidad visual (`g4-textiles.css`)

El catálogo público (`/textiles`) usa `<ModuloCatalogo>` del Core, que trae su propio
hero y grilla de productos. Para que se vea con la identidad "Tejiendo Oportunidades"
(marrón/tierra, tipografías Funnel Display + Playwrite DE Grund, fondo con las imágenes
`back.png`/`back2.png`) **sin editar `src/core`**, `index.jsx` envuelve `<ModuloCatalogo>`
en un `<div className="g4t g4t-modulo">` y `g4-textiles.css` sobrescribe por CSS la
sección del hero (que trae su color inline desde `modulos.js`, archivo del núcleo). El
emoji del hero (`modulo.emoji`) se oculta y se reemplaza visualmente por un ícono propio
en SVG (`/g4/icono.svg`).

El resto de nuestras páginas (`AdminGuard`, `AdminProductos`, `AdminProductoForm`,
`ProductoDetalle`) usan directamente las clases `g4t-*` (tarjetas redondeadas, botones
con relieve, tabla, inputs) definidas en el mismo archivo.

Los assets propios viven en `frontend/public/g4/` (no en `src/core`): `back.png`,
`back2.png`, `icono.svg`, `logo.svg` y las ilustraciones de `productos/`.

## Qué no se tocó

El navbar superior, la tira de módulos y el footer (`NavbarAmazon`, `Footer`,
`LoginModalAmazon`, `App.jsx`) son del núcleo y de los otros 5 grupos: siguen con su
estilo original en todas las rutas, incluidas las nuestras.
