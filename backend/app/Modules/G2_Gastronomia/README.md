# Módulo G2 (G2_Gastronomia) · "Sabores y Tradiciones del Cusco"

- Prefijo de tablas: `gas_` (`gas_platos`, `gas_plato_imagenes`, `gas_plato_ingredientes`, `gas_menus`, `gas_menu_platos`, `gas_pedido_detalles`).
- Tablas comunes que usa (siempre filtradas por `id_bloque = 2`): `emprendedores`, `consentimientos`, `horarios_atencion`, `ubicaciones`, `categorias`, `ingredientes`, `pedidos`.
- Rutas: `routes.php` → se publican en `/api/g2/...`
- Todo lo que esté dentro de esta carpeta es del Grupo 2. Para cambiar algo del núcleo (`app/Modules/Core`, `routes/api.php`, el SQL maestro) abre un Issue al Grupo 7.

## Estructura

| Carpeta | Contenido |
|---|---|
| `Models/` | `Plato`, `PlatoImagen`, `Menu`, `Categoria` (scope bloque 2), `Ingrediente` |
| `Support/` | `Bloque2` (constantes, slugs, validación de emprendedor del bloque) · `Imagenes` (data URL → `storage/app/public/g2`, valida tipo real, máx. 4 MB) |
| `Http/Controllers/` | `PlatoController` (hereda de `ModuloCatalogoController`), `MenuController`, `EmprendedorController`, `PedidoController`, `ReporteController` |

## Endpoints

**Públicos**

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/g2/catalogo?q=&categoria=&emprendedor=&disponible=1` | Platos publicados (vista `v_catalogo_portal`) |
| GET | `/api/g2/catalogo/{id}` | Detalle: fotos, ingredientes, cocinera y más platos |
| GET | `/api/g2/categorias` | Categorías del bloque con conteo |
| GET | `/api/g2/menus` | Menús de hoy o permanentes |
| GET | `/api/g2/cocineras` · `/api/g2/cocineras/{slug}` | Perfiles públicos (respetan el consentimiento) |

**Panel** (`auth:sanctum` + `module.access:2` → superadmin o `admin_g2`)

| Método | Ruta |
|---|---|
| GET | `admin/resumen` |
| GET, POST | `admin/platos` |
| GET, PUT, DELETE | `admin/platos/{id}` (DELETE → 409 si tiene pedidos; se oculta) |
| PATCH | `admin/platos/{id}/estado` (`estado`, `disponible_hoy`; publicar exige foto) |
| POST · PATCH · DELETE | `admin/platos/{id}/imagenes` · `.../{img}/principal` · `.../{img}` |
| GET, POST | `admin/ingredientes` · GET `admin/categorias` |
| GET, POST, PUT, DELETE | `admin/menus[/{id}]` |
| GET | `admin/pedidos` (el estado se cambia con `PATCH /api/core/pedidos/{id}/estado`) |
| GET · GET, PUT | `admin/emprendedores` · `admin/emprendedores/{id}` |
| POST · PATCH | `admin/emprendedores/{id}/consentimientos` · `admin/consentimientos/{id}/revocar` |
| PATCH | `admin/emprendedores/{id}/publicar` · `.../despublicar` (422 si falta ficha o consentimiento) |
| PUT | `admin/emprendedores/{id}/horarios` |
| POST · PUT, DELETE | `admin/emprendedores/{id}/ubicaciones` · `admin/ubicaciones/{id}` |

## Reglas de negocio

- Un perfil solo se publica con ficha completa y consentimiento vigente con `publica_nombre = 1` (trigger de la BD → la API responde 422).
- Revocar el consentimiento despublica el perfil (trigger) y sus platos salen del catálogo.
- No se guarda DNI, edad ni domicilio: las ubicaciones solo pueden ser punto de venta, feria, taller o punto de encuentro.
- Un plato con pedidos no se borra (409): se oculta.
