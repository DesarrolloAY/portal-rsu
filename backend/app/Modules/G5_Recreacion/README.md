# Módulo G5 · Turismo y Recreación ("Experiencias Vivas Cusco")

Todo lo que está dentro de esta carpeta es del Grupo 5. Para cambiar algo del núcleo
(`app/Modules/Core`, `routes/api.php`, `database/`) se abre un Issue al Grupo 7.

## Base de datos (prefijo `tur_`)

Las tablas siguen `schema_rsu_master_v2_unificado.sql` (sección G), enlazadas al núcleo v03:
la FK va a `emprendedores(id_emprendedor)`.

| Tabla | Para qué |
|---|---|
| `tur_catalogo` | Platos, espacios, hierbas y artesanías de cada emprendedor del bloque 5 |
| `tur_galeria` | Fotos de cada ítem |
| `tur_solicitud` / `tur_solicitud_detalle` | Reservas en la quinta y pedidos de productos (el visitante no necesita cuenta) |
| `tur_consulta` | Dudas de los visitantes |

- `database/g5_tur_tablas.sql`: crea las tablas. Se entrega al Grupo 7 por Issue para sumarlo al script maestro.
  Mientras tanto, cada integrante lo corre en su MySQL **después** de `schema_rsu_master_v03.sql`.
- `database/g5_tur_demo.sql`: completa los datos de G5-E01 (Mama Berna) y G5-E02 (Don Vidal) y carga el catálogo de demostración.

## Sin login propio

No hay tabla de usuarios ni endpoint de ingreso del módulo: se usa la sesión del portal
(`/api/core/auth/login`, Sanctum).

- **Admin del bloque**: `superadmin` o `admin_g5` (middleware `module.access:5`).
- **Emprendedor**: usuario con rol `emprendedor` vinculado en `emprendedores.user_id` a un emprendimiento con `id_bloque = 5`.
  Las cuentas las crea el Grupo 7; hoy G5-E01 y G5-E02 no tienen `user_id`, así que solo el admin gestiona su catálogo.

## Rutas (`/api/g5/...`)

| Método | Ruta | Quién |
|---|---|---|
| GET | `emprendedores`, `catalogo` | Público (solo emprendedores de `v_emprendedores_publicos`) |
| POST | `solicitudes`, `consultas` | Público, con límite de 10 por minuto |
| GET | `panel`, `panel/novedades` | Emprendedor: solo lo suyo |
| POST/PATCH/DELETE | `panel/items[/{id}]`, `panel/items/{id}/foto`, `panel/items/{id}/stock` | Emprendedor |
| PATCH | `panel/solicitudes/{id}`, `panel/consultas/{id}` | Emprendedor |
| GET | `admin`, `admin/novedades`, `admin/resumen` | Admin del bloque (`?emprendedor=ID` para filtrar) |
| (mismas que panel) | `admin/items...`, `admin/solicitudes/{id}`, `admin/consultas/{id}` | Admin, sobre todo el bloque |
| PATCH | `admin/items/{id}/publicacion` | Admin: publicar/ocultar y sello RSU |

`GestionController` sirve a los dos paneles; `Support\Alcance` decide por el nombre de la ruta
(`g5.admin.*` o `g5.panel.*`) qué emprendedores ve cada uno. Lo ajeno responde 404.

## Reglas que valida el backend

- Precios y total de cada solicitud salen de la base, no del navegador; las filas se bloquean (`lockForUpdate`).
- Una reserva solo lleva platos o espacios; un pedido solo hierbas o artesanías.
- Al aceptar una solicitud se descuenta el stock de los ítems que lo controlan.
- Estados: `pendiente → confirmada | rechazada | cancelada`, `confirmada → completada | cancelada`.
- Todo ítem nuevo nace en `borrador` y sin sello RSU; solo el admin lo publica y lo verifica.
- Un ítem que ya estuvo en una solicitud no se borra: se marca como agotado.

## Pendiente con el Grupo 7

- Sumar `g5_tur_tablas.sql` al script maestro.
- Registrar `tur_catalogo` en `ModuloRegistry` si se quiere que los ítems salgan en el catálogo global y el carrito del portal
  (hoy el registro apunta a `rec_experiencia`).
- Crear las cuentas `emprendedor` de G5-E01 y G5-E02 y vincularlas en `emprendedores.user_id`.
