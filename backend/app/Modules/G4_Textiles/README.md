# Módulo G4 — Textiles y Cuero ("Tejiendo Oportunidades")

- Prefijo de tablas: `tex_`
- Rutas: `routes.php` → se publican en `/api/g4/...`
- Controlador base: `Http/Controllers/PrendaController.php` (hereda de `Core\Http\Controllers\ModuloCatalogoController`)
- Todo lo que esté dentro de esta carpeta es del Grupo 4. Para cambiar algo del núcleo (`app/Modules/Core`, `routes/api.php`, el SQL maestro) abre un Issue al Grupo 7.

## Qué contiene

### Modelos (`Models/`)
- `TexProducto` — tabla `tex_productos`. Relaciones: `emprendedor`, `categoria`, `variantes`, `imagenes`, `materiales` (muchos-a-muchos vía `tex_producto_materiales`).
- `TexVariante` — tabla `tex_variantes` (talla/color/stock/precio adicional).
- `TexProductoImagen` — tabla `tex_producto_imagenes`.
- `TexTalla` / `TexColor` — catálogos compartidos del módulo (`tex_tallas`, `tex_colores`).
- `Categoria` / `Material` — mapean las tablas compartidas del núcleo (`categorias`, `materiales`) acotadas por `id_bloque = 4` (no crean ni modifican esas tablas, solo leen/escriben lo que pertenece a este bloque).

### Controlador (`Http/Controllers/PrendaController.php`)
Hereda `index`, `show` (sobrescrito para incluir variantes y materiales) y `adminIndex` de `ModuloCatalogoController`. Agrega:

- CRUD de prendas: `store`, `update`, `cambiarEstado`, `destroy` (si la prenda ya tiene pedidos, se oculta en vez de borrarse).
- CRUD de variantes (talla/color/stock): `storeVariante`, `updateVariante`, `destroyVariante`.
- CRUD de imágenes: `storeImagen`, `marcarImagenPrincipal`, `destroyImagen`.
- Materiales: `sincronizarMateriales` (sync del pivote), `storeMaterial`, `storeCategoria`.
- Catálogos auxiliares de solo lectura: `tallas`, `colores`, `categorias`, `materialesDisponibles`.

Toda operación de escritura valida que el producto/variante/imagen pertenezca a un emprendedor del bloque 4 (`id_bloque = 4`), nunca confía en IDs sueltos del cliente.

### Rutas (`routes.php`)
- Públicas: `GET catalogo`, `GET catalogo/{id}`, `GET tallas`, `GET colores`, `GET categorias`, `GET materiales`.
- Protegidas (`auth:sanctum` + `module.access:4`, prefijo `/admin`): CRUD completo de productos, variantes, imágenes y materiales.

### Qué NO hace este módulo (decisión del Core, no nuestra)
- No gestiona pagos ni pasarela: el pedido se arma con la tabla compartida `pedidos` y se envía por WhatsApp (`Core\Http\Controllers\PedidoWhatsAppController`), igual que los otros 5 módulos.
- No tiene su propio login: usa `users` + Sanctum del núcleo.
