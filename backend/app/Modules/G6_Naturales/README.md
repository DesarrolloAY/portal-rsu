# Módulo G6 · Productos Naturales ("Raíces Naturales")

- Prefijo de tablas: `pn_` (`pn_productos`, `pn_producto_imagenes`, `pn_producto_ingredientes`, `pn_pedido_detalles`)
- Rutas: `routes.php` → se publican en `/api/g6/...`. Lecturas públicas; escrituras con `auth:sanctum` + `module.access:6` (superadmin o `admin_g6`).
- **Sin login propio**: usa el login único del portal (G7). No se tocó nada del núcleo, `routes/api.php` ni `database/`.

## Qué incluye

| Archivo | Para qué sirve |
|---|---|
| `Http/Controllers/ProductoNaturalController.php` | Catálogo público (con filtro por categoría), detalle con ingredientes y advertencias, y CRUD del panel: revisión, disponibilidad/stock |
| `Http/Controllers/ImagenProductoController.php` | Fotos (hasta 6, JPG/PNG/WebP ≤ 3 MB), foto principal |
| `Http/Controllers/AsistenteController.php` + `Config/especialistas.json` | Especialistas del asistente y su WhatsApp |
| `Models/Producto.php`, `Models/ProductoImagen.php` | Modelos con `$table`, `$primaryKey`, `$fillable` |
| `Database/demo_g6.sql` | Datos de demostración (opcional, idempotente) |

## Endpoints

Públicos: `GET catalogo?q=&categoria=<slug>&orden=recientes|precio_asc|precio_desc|nombre` · `GET catalogo/{id}` (incluye ingredientes y `categoria_slug`) · `GET categorias` · `GET especialistas`.
Panel (`admin/…`): `resumen` (contadores y stock bajo) · `items` (lista, crear, ver, editar, borrar) · `items/{id}/revision` · `items/{id}/disponibilidad` · `items/{id}/imagenes` · `imagenes/{id}/principal` · `emprendedores` · `ingredientes`.

## Reglas del esquema que respeta

- Un producto solo se publica con `revision_estado = 'aprobada'` (CHECK `chk_pn_revision_aprobada`). Se ve en el portal si además su emprendedor es público (consentimiento vigente).
- Editar nombre, descripción, usos, advertencias, categoría o ingredientes vuelve la revisión a `pendiente` y, si estaba publicado, a `borrador`. Cambiar precio o stock no.
- Stock 0 ⇒ `agotado`; al reponerlo (y estando aprobado) vuelve a `publicado`.
- Textos con promesas de curación («cura», «garantiza»…) se rechazan: solo se describe el uso tradicional.
- `id_emprendedor` debe ser del bloque 6 y no estar suspendido. Un producto con pedidos no se borra: se oculta.
- Todo cambio queda en `auditoria`.

## Asistente de consultas

Frontend: `frontend/src/modules/g6-naturales/components/AgenteConsultas.jsx` (esquina inferior izquierda; el widget del núcleo ocupa la derecha).

1. **Preguntas frecuentes**: salen de `preguntas_frecuentes` (generales + bloque 6; el admin las edita con `/api/core/admin/bloques/6/faqs`).
2. **Consulta compleja** (sin FAQ que la responda, o «no resolvió mi duda»): pregunta con qué especialista desea hablar y abre el WhatsApp de ese especialista con la consulta ya escrita. Recomienda uno según palabras clave y el producto que está viendo.

Los especialistas se editan en `Config/especialistas.json` (`whatsapp` de 9 dígitos, sin +51). Los números `9000000xx` son **ficticios**: cámbielos por los reales. Si uno queda vacío se usa `bloques.whatsapp_soporte`.

## Probar en local

```bash
mysql -u root -p < ../../../../database/schema_rsu_master_v03.sql        # esquema maestro (MySQL 8.4)
mysql -u root -p portal_rsu_uac < Database/demo_g6.sql                    # datos de demostración (opcional)
```
Ingreso: `admin_g6` (clave en el canal privado del Grupo 7) → `http://localhost:5173/productos-naturales/panel`.

> Nota: el script maestro usa `INSERT … AS n ON DUPLICATE KEY UPDATE`, sintaxis de MySQL 8.0.19+. **No funciona en MariaDB**: las tablas se crean, pero se detiene en los datos iniciales.
