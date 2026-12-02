<?php

namespace App\Modules\G5_Recreacion\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;

/**
 * Catálogo del Grupo 5. Hereda index, show y adminIndex del núcleo.
 * Añade aquí los métodos propios del módulo (crear, editar, publicar, subir imágenes...).
 * Las tablas que este grupo puede modificar son las de su prefijo.
 */
class ExperienciaController extends ModuloCatalogoController
{
    protected string $tipo = 'rec_experiencia';
}
