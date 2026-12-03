# Módulo G3 (G3_Munecas)

- Prefijo de tablas: `mun_`
- Rutas: `routes.php` → se publican en `/api/g3/...`
- Controlador base: `Http/Controllers/JugueteController.php` (hereda de `Core\Http\Controllers\ModuloCatalogoController`)
- Todo lo que esté dentro de esta carpeta es del Grupo 3. Para cambiar algo del núcleo (`app/Modules/Core`, `routes/api.php`, el SQL maestro) abre un Issue al Grupo 7.

La configuración editable del módulo reutiliza los campos de `bloques` definidos por el esquema maestro v03. Las preguntas frecuentes se administran mediante las rutas existentes del núcleo. El esquema v03 no incluye campos para avatar de administrador ni QR de pago; esos cambios requieren aprobación del Grupo 7 y una nueva versión del SQL maestro.
