<?php

namespace App\Modules\G4_Textiles\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;

/**
 * Catálogo del Grupo 4. Hereda index, show y adminIndex del núcleo.
 * Añade aquí los métodos propios del módulo (crear, editar, publicar, subir imágenes...).
 * Las tablas que este grupo puede modificar son las de su prefijo.
 */
class PrendaController extends ModuloCatalogoController
{
    protected string $tipo = 'tex_producto';
}
