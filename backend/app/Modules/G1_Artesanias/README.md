# Módulo G1 (G1_Artesanias) · Artesanos Digitales del Cusco

- Prefijo de tablas: `art_` (art_productos, art_producto_imagenes, art_producto_materiales, art_pedido_detalles).
- Usa además, siempre filtradas por `id_bloque = 1`, las tablas comunes: emprendedores, consentimientos,
  emprendedor_galeria, categorias, materiales, eventos_visita y pedidos (solo lectura).
- No crea ni modifica tablas: trabaja sobre el script maestro v03.
- Login, carrito y envío del pedido por WhatsApp: los del núcleo (`/api/core/...`).

## Rutas (`routes.php` → `/api/g1/...`)

| Grupo | Rutas |
| --- | --- |
| Público | `GET catalogo` (q, categoria, emprendedor, orden), `GET catalogo/{id}`, `GET categorias`, `GET artesanos`, `GET artesanos/{slug}` |
| Panel (superadmin o admin_g1) | `admin/resumen`, `admin/opciones`, `admin/artesanos` (+ foto, estado, consentimiento, galería), `admin/productos` (+ fotos), `admin/categorias`, `admin/materiales`, `admin/eventos`, `admin/pedidos` |

El estado de un pedido se cambia con la ruta del núcleo `PATCH /api/core/pedidos/{id}/estado`.

## Datos de prueba

```
php artisan db:seed --class="App\Modules\G1_Artesanias\Database\DatosPruebaG1"
php artisan db:seed --class="App\Modules\G1_Artesanias\Database\BorrarDatosPruebaG1"
```

Crea 3 artesanos ficticios (códigos `G1-DEMO1..3`) con consentimiento, fotos, 10 productos, ferias y
3 pedidos de `cliente_demo`. No toca a los emprendedores oficiales G1-E01..E05. El segundo comando los
quita antes de la presentación.

## Imágenes

Se guardan en `storage/app/public/g1/...` y en la base queda la URL completa (`APP_URL/storage/...`).
Requiere `php artisan storage:link`. Formatos: jpg, jpeg, png, webp. El escaneo del consentimiento
va al disco privado (`storage/app/private/g1/consentimientos`).

Todo lo que esté dentro de esta carpeta es del Grupo 1. Para cambiar algo del núcleo
(`app/Modules/Core`, `routes/api.php`, el SQL maestro) se abre un Issue al Grupo 7.
